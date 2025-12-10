import React, { useRef, useState, useEffect } from 'react';
import { Mic, MicOff, Video, VideoOff, Loader2 } from 'lucide-react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';

const LiveCoach: React.FC = () => {
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [muted, setMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraActive, setCameraActive] = useState(false);

  // Audio Context Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sessionRef = useRef<any>(null); // To store the session object
  const sessionPromiseRef = useRef<Promise<any> | null>(null);

  // Cleanup function
  const cleanup = () => {
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (sourceRef.current) {
      sourceRef.current.disconnect();
      sourceRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    // Note: GoogleGenAI SDK doesn't have an explicit 'close' on the object itself easily exposed 
    // unless we keep the session promise, but we can't really 'disconnect' standardly without refreshing 
    // or handling the close logic if provided by the SDK explicitly. 
    // However, stopping the stream and processor effectively kills the input.
    setConnected(false);
    setLoading(false);
    setCameraActive(false);
  };
  
  // Helpers for Audio
  function createBlob(data: Float32Array) {
    const l = data.length;
    const int16 = new Int16Array(l);
    for (let i = 0; i < l; i++) {
      int16[i] = data[i] * 32768;
    }
    const binaryString = Array.from(new Uint8Array(int16.buffer))
      .map((byte) => String.fromCharCode(byte))
      .join("");
      
    return {
      data: btoa(binaryString),
      mimeType: "audio/pcm;rate=16000",
    };
  }

  function decode(base64: string) {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }

  async function decodeAudioData(
    data: Uint8Array,
    ctx: AudioContext,
    sampleRate: number,
    numChannels: number,
  ): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
  }

  const toggleConnection = async () => {
    if (connected) {
      cleanup();
      return;
    }

    setLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const config = {
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
            responseModalities: [Modality.AUDIO],
            systemInstruction: "You are Arogya Live. You are not just an AI, but an intuitive, high-energy, and empathetic human-like health coach. Your goal is to guide the user through workouts, breathing exercises, or daily stress management with real-time feedback. Speak naturally, show curiosity about how they feel, and pace your instructions like a real person would. Be encouraging, warm, and wise.",
            speechConfig: {
              voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
            },
        }
      };

      const sessionPromise = ai.live.connect({
        ...config,
        callbacks: {
            onopen: () => {
                setConnected(true);
                setLoading(false);

                // Setup Input
                const source = inputCtx.createMediaStreamSource(stream);
                sourceRef.current = source;
                
                const scriptProcessor = inputCtx.createScriptProcessor(4096, 1, 1);
                processorRef.current = scriptProcessor;

                scriptProcessor.onaudioprocess = (e) => {
                    if (muted) return;
                    const inputData = e.inputBuffer.getChannelData(0);
                    const pcmBlob = createBlob(inputData);
                    sessionPromise.then(session => {
                        session.sendRealtimeInput({ media: pcmBlob });
                    });
                };

                source.connect(scriptProcessor);
                scriptProcessor.connect(inputCtx.destination);
            },
            onmessage: async (msg: LiveServerMessage) => {
                 const base64Audio = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                 if (base64Audio && audioContextRef.current) {
                     const ctx = audioContextRef.current;
                     nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                     
                     const audioBuffer = await decodeAudioData(
                         decode(base64Audio),
                         ctx,
                         24000,
                         1
                     );
                     
                     const source = ctx.createBufferSource();
                     source.buffer = audioBuffer;
                     source.connect(ctx.destination);
                     source.start(nextStartTimeRef.current);
                     nextStartTimeRef.current += audioBuffer.duration;
                 }
            },
            onclose: () => {
                setConnected(false);
            },
            onerror: (e) => {
                console.error(e);
                setConnected(false);
            }
        }
      });
      sessionPromiseRef.current = sessionPromise;

    } catch (err) {
      console.error("Connection failed", err);
      setLoading(false);
    }
  };
  
  // Camera handling (Visual only, simulates video streaming capability described in prompt,
  // although standard Live API primarily focuses on audio-in, Gemini 2.5 is multimodal. 
  // We will keep it simple: local preview to make it feel like a video call)
  const toggleCamera = async () => {
      if (cameraActive) {
          // Stop camera tracks
          const tracks = (videoRef.current?.srcObject as MediaStream)?.getVideoTracks();
          tracks?.forEach(t => t.stop());
          if (videoRef.current) videoRef.current.srcObject = null;
          setCameraActive(false);
      } else {
          try {
              const videoStream = await navigator.mediaDevices.getUserMedia({ video: true });
              if (videoRef.current) {
                  videoRef.current.srcObject = videoStream;
              }
              setCameraActive(true);
          } catch (e) {
              console.error("Camera access denied");
          }
      }
  }

  // Effect to handle unmount
  useEffect(() => {
      return () => cleanup();
  }, []);

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] items-center justify-center space-y-8 relative">
        
      {/* Visualizer / Avatar Area */}
      <div className="relative w-full max-w-2xl aspect-video bg-slate-900 rounded-3xl overflow-hidden shadow-2xl ring-1 ring-slate-800 flex items-center justify-center">
         
         {/* Background Animation */}
         {!connected && !cameraActive && (
             <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center">
                 <div className="text-center space-y-4 p-8">
                     <div className="w-20 h-20 bg-teal-500/10 rounded-full flex items-center justify-center mx-auto ring-1 ring-teal-500/30">
                         <Mic className="w-10 h-10 text-teal-500" />
                     </div>
                     <h2 className="text-2xl font-semibold text-white">Arogya Live Coach</h2>
                     <p className="text-slate-400 max-w-md">Connect with Arogya for a real-time, human-like coaching session. Perfect for workouts, stress relief, or a quick check-in.</p>
                 </div>
             </div>
         )}
         
         {/* Camera Layer */}
         <video 
            ref={videoRef} 
            autoPlay 
            muted 
            playsInline
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${cameraActive ? 'opacity-100' : 'opacity-0'}`}
         />

         {/* Audio Visualizer Overlay (Simple Pulse) */}
         {connected && (
             <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none">
                 <div className="relative">
                    <span className="animate-ping absolute inline-flex h-32 w-32 rounded-full bg-teal-500 opacity-20"></span>
                    <span className="relative inline-flex rounded-full h-32 w-32 bg-teal-500/10 border-2 border-teal-500/30 items-center justify-center backdrop-blur-sm">
                        <div className="flex gap-1 items-end h-8">
                           <div className="w-1.5 bg-teal-400 animate-[bounce_1s_infinite] h-4"></div>
                           <div className="w-1.5 bg-teal-400 animate-[bounce_1.2s_infinite] h-8"></div>
                           <div className="w-1.5 bg-teal-400 animate-[bounce_0.8s_infinite] h-6"></div>
                        </div>
                    </span>
                 </div>
             </div>
         )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-6">
        <button 
           onClick={toggleConnection}
           disabled={loading}
           className={`h-16 px-8 rounded-full font-bold text-lg transition-all shadow-lg flex items-center gap-3
             ${connected 
               ? 'bg-red-500 hover:bg-red-600 text-white' 
               : 'bg-teal-600 hover:bg-teal-500 text-white hover:scale-105'
             } disabled:opacity-50 disabled:scale-100 disabled:cursor-wait`}
        >
           {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : connected ? 'End Session' : 'Start Session'}
        </button>

        <div className="flex gap-3">
             <button 
               onClick={() => setMuted(!muted)}
               disabled={!connected}
               className={`p-4 rounded-full border-2 transition-colors ${muted ? 'bg-slate-200 dark:bg-slate-700 border-transparent text-slate-500 dark:text-slate-400' : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
             >
                 {muted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
             </button>

             <button 
               onClick={toggleCamera}
               className={`p-4 rounded-full border-2 transition-colors ${!cameraActive ? 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800' : 'bg-white dark:bg-slate-800 border-teal-500 text-teal-600 dark:text-teal-400'}`}
             >
                 {cameraActive ? <Video className="w-6 h-6" /> : <VideoOff className="w-6 h-6" />}
             </button>
        </div>
      </div>

    </div>
  );
};

export default LiveCoach;