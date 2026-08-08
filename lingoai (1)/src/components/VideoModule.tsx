import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Play, Pause, Languages, Subtitles, Loader2, ArrowRight } from "lucide-react";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function VideoModule({ level, onBack }: { level: string, onBack: () => void }) {
  const [loading, setLoading] = useState(true);
  const [script, setScript] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showUzbek, setShowUzbek] = useState(true);
  const [showEnglish, setShowEnglish] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchVideoScript();
  }, [level]);

  const fetchVideoScript = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a short ${level} level English video script (dialogue) with Uzbek translations. 
        Return as a JSON array of objects: { english: string, uzbek: string, speaker: string }.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                english: { type: Type.STRING },
                uzbek: { type: Type.STRING },
                speaker: { type: Type.STRING }
              },
              required: ["english", "uzbek", "speaker"]
            }
          }
        }
      });
      setScript(JSON.parse(response.text));
    } catch (error) {
      console.error(error);
      setScript([]);
      setError("This video module could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="flex flex-col items-center justify-center h-full gap-4"><Loader2 className="w-12 h-12 text-primary animate-spin" /><p>Generating immersive video content...</p></div>;
  if (!loading && script.length === 0) return <div className="flex flex-col items-center justify-center h-full gap-4 text-center"><p className="text-xl font-bold text-slate-800">Module unavailable</p><p className="text-slate-500">{error || "There is no video content yet."}</p><button onClick={onBack} className="btn-secondary px-8">Back to Dashboard</button></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="glass aspect-video rounded-3xl overflow-hidden relative bg-slate-900 flex items-center justify-center group">
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        
        <div className="text-center p-8 z-10 space-y-6">
          <p className="text-indigo-400 font-bold uppercase tracking-widest text-sm">{script[currentIndex].speaker}</p>
          
          <div className="space-y-4">
            {showEnglish && (
              <motion.h2 
                key={`en-${currentIndex}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl md:text-5xl font-bold text-white leading-tight"
              >
                {script[currentIndex].english}
              </motion.h2>
            )}
            {showUzbek && (
              <motion.p 
                key={`uz-${currentIndex}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xl md:text-2xl text-slate-300 font-medium"
              >
                {script[currentIndex].uzbek}
              </motion.p>
            )}
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-6 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => setCurrentIndex(c => Math.max(0, c - 1))}
            className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md"
          >
            <ArrowRight className="w-6 h-6 rotate-180" />
          </button>
          <button className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white shadow-xl">
            <Play className="w-8 h-8 fill-white" />
          </button>
          <button 
            onClick={() => setCurrentIndex(c => Math.min(script.length - 1, c + 1))}
            className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white backdrop-blur-md"
          >
            <ArrowRight className="w-6 h-6" />
          </button>
        </div>
      </div>

      <div className="flex justify-between items-center glass p-6 rounded-2xl">
        <div className="flex gap-4">
          <button 
            onClick={() => setShowEnglish(!showEnglish)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${showEnglish ? "bg-primary text-white" : "bg-slate-100 text-slate-500"}`}
          >
            <Subtitles className="w-4 h-4" /> English
          </button>
          <button 
            onClick={() => setShowUzbek(!showUzbek)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-all ${showUzbek ? "bg-secondary text-white" : "bg-slate-100 text-slate-500"}`}
          >
            <Languages className="w-4 h-4" /> Uzbek
          </button>
        </div>
        <div className="text-slate-400 font-bold">
          {currentIndex + 1} / {script.length}
        </div>
      </div>
    </div>
  );
}
