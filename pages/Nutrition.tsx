import React, { useState } from 'react';
import { Camera, Upload, ChefHat, Loader2, Info } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { analyzeNutrition } from '../services/gemini';

const Nutrition: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setAnalysis(null); // Reset previous analysis
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    // Strip base64 header
    const base64Data = image.split(',')[1];
    const result = await analyzeNutrition(base64Data, notes);
    setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center md:text-left">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Arogya Nutrition</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Snap a photo. Arogya will analyze not just the macros, but how this meal fits your balance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm transition-colors">
            <label className="block w-full cursor-pointer group">
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleImageUpload}
              />
              <div className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-colors ${image ? 'border-teal-500 bg-teal-50 dark:bg-teal-900/20' : 'border-slate-300 dark:border-slate-700 group-hover:border-teal-400 group-hover:bg-slate-50 dark:group-hover:bg-slate-800'}`}>
                {image ? (
                  <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-md">
                    <img src={image} alt="Meal" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-white font-medium flex items-center gap-2"><Camera className="w-4 h-4"/> Change Photo</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="p-4 bg-teal-100 dark:bg-teal-900/50 text-teal-600 dark:text-teal-400 rounded-full mb-4 group-hover:scale-110 transition-transform">
                      <Upload className="w-6 h-6" />
                    </div>
                    <p className="font-semibold text-slate-700 dark:text-slate-300">Click to upload meal photo</p>
                    <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">or drag and drop here</p>
                  </>
                )}
              </div>
            </label>

            <div className="mt-4">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">How are you feeling?</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Feeling a bit tired, need energy..."
                className="w-full p-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500"
                rows={2}
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={!image || loading}
              className="w-full mt-4 bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Understanding Meal...
                </>
              ) : (
                <>
                  <ChefHat className="w-5 h-5" />
                  Analyze Nutrition
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results Section */}
        <div className="space-y-4">
           {!analysis && !loading && (
             <div className="h-full flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 p-8 border border-slate-200 dark:border-slate-800 border-dashed rounded-2xl bg-slate-50/50 dark:bg-slate-900/50">
               <Info className="w-12 h-12 mb-3 opacity-50" />
               <p className="text-center">Upload a photo to see Arogya's nutritional breakdown.</p>
             </div>
           )}

           {loading && (
             <div className="h-full flex flex-col items-center justify-center p-8">
               <div className="w-full max-w-xs space-y-4">
                 <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-3/4"></div>
                 <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse"></div>
                 <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded animate-pulse w-5/6"></div>
                 <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded-xl animate-pulse mt-6"></div>
               </div>
             </div>
           )}

           {analysis && (
             <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden transition-colors">
               <div className="bg-teal-50 dark:bg-teal-900/20 px-6 py-4 border-b border-teal-100 dark:border-teal-900/50 flex items-center justify-between">
                 <h3 className="font-bold text-teal-800 dark:text-teal-400 flex items-center gap-2">
                   <SparklesIcon /> Analysis Result
                 </h3>
               </div>
               <div className="p-6 prose prose-teal dark:prose-invert prose-sm max-w-none text-slate-900 dark:text-slate-200">
                 <ReactMarkdown>{analysis}</ReactMarkdown>
               </div>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

const SparklesIcon = () => (
  <svg className="w-4 h-4 text-teal-600 dark:text-teal-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
  </svg>
)

export default Nutrition;