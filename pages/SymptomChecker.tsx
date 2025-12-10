import React, { useState } from 'react';
import { Send, Plus, AlertCircle, Bot } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { analyzeSymptoms } from '../services/gemini';
import { HealthData } from '../types';

interface Props {
  data: HealthData;
}

const SymptomChecker: React.FC<Props> = ({ data }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Array<{role: 'user' | 'model', text: string, image?: string}>>([
    { role: 'model', text: "Hello, I'm Arogya. I'm here to listen. How are you feeling today? You can describe any symptoms or upload a photo, and I'll help you understand what your body might be telling you." }
  ]);
  const [loading, setLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && !selectedImage) || loading) return;

    const userMsg = { role: 'user' as const, text: input, image: selectedImage || undefined };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    const imageToSend = selectedImage;
    setSelectedImage(null); // Clear after sending
    setLoading(true);

    try {
      const base64Image = imageToSend ? imageToSend.split(',')[1] : undefined;
      const responseText = await analyzeSymptoms(userMsg.text, data, base64Image);
      
      setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'model', text: "Sorry, I had trouble connecting. Please try again." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex-1 overflow-y-auto space-y-4 pr-2 pb-4">
        {/* Warning Banner */}
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800 dark:text-amber-200">
            <strong>Disclaimer:</strong> I am Arogya, your AI assistant. While I care deeply about your health, I am not a doctor. My advice is for informational and wellness purposes only. For emergencies, please call professional services.
          </p>
        </div>

        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-slate-200 dark:bg-slate-700' : 'bg-teal-100 dark:bg-teal-900/50 text-teal-600 dark:text-teal-400'}`}>
              {msg.role === 'user' ? <div className="w-2 h-2 bg-slate-500 dark:bg-slate-300 rounded-full" /> : <Bot className="w-5 h-5" />}
            </div>
            
            <div className={`max-w-[80%] space-y-2 ${msg.role === 'user' ? 'items-end flex flex-col' : ''}`}>
              {msg.image && (
                <img src={msg.image} alt="User upload" className="max-w-xs rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm" />
              )}
              <div className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-slate-800 dark:bg-slate-700 text-white rounded-tr-sm' 
                  : 'bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-200 rounded-tl-sm prose prose-sm dark:prose-invert max-w-none'
              }`}>
                {msg.role === 'model' ? <ReactMarkdown>{msg.text}</ReactMarkdown> : msg.text}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-4">
             <div className="w-8 h-8 rounded-full bg-teal-100 dark:bg-teal-900/50 flex items-center justify-center shrink-0 text-teal-600 dark:text-teal-400">
               <Bot className="w-5 h-5" />
             </div>
             <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2">
               <div className="w-2 h-2 bg-slate-400 dark:bg-slate-600 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></div>
               <div className="w-2 h-2 bg-slate-400 dark:bg-slate-600 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></div>
               <div className="w-2 h-2 bg-slate-400 dark:bg-slate-600 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></div>
             </div>
          </div>
        )}
      </div>

      <div className="mt-4 bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-end gap-2 transition-colors">
        <label className="p-3 text-slate-400 dark:text-slate-500 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl cursor-pointer transition-colors relative">
          <input type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
          <Plus className="w-5 h-5" />
          {selectedImage && <span className="absolute top-2 right-2 w-2 h-2 bg-teal-500 rounded-full border border-white dark:border-slate-900"></span>}
        </label>
        
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
             if (e.key === 'Enter' && !e.shiftKey) {
               e.preventDefault();
               handleSend();
             }
          }}
          placeholder="Describe how you feel..."
          className="flex-1 max-h-32 p-3 bg-transparent border-0 focus:ring-0 outline-none resize-none text-slate-700 dark:text-slate-200 placeholder:text-slate-400 dark:placeholder:text-slate-600"
          rows={1}
        />

        <button 
          onClick={handleSend}
          disabled={(!input.trim() && !selectedImage) || loading}
          className="p-3 bg-teal-600 hover:bg-teal-700 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default SymptomChecker;