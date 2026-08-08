import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Loader2, 
  Mic, 
  Square, 
  Play, 
  RotateCcw, 
  Trophy, 
  CheckCircle2, 
  XCircle, 
  ArrowRight,
  Volume2,
  Brain
} from "lucide-react";
import { GoogleGenAI, Type } from "@google/genai";
import ReactMarkdown from "react-markdown";
import { useTranslation } from "../lib/LanguageContext";
import { userApi } from "../lib/api";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function SpeakingModule({ moduleId, level, userId, onBack }: { moduleId: string, level: string, userId: string, onBack: () => void }) {
  const t = useTranslation();
  const [loading, setLoading] = useState(true);
  const [exercises, setExercises] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [evaluation, setEvaluation] = useState<any>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [score, setScore] = useState(0);
  const [error, setError] = useState("");

  const mediaRecorder = useRef<MediaRecorder | null>(null);
  const audioChunks = useRef<Blob[]>([]);

  useEffect(() => {
    fetchExercises();
  }, [moduleId, level]);

  const fetchExercises = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate 3 ${level} level English ${moduleId.replace('_', ' ')} exercises. 
        Return them as a JSON array of objects with fields: prompt (text to read or describe), context (optional instructions).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                prompt: { type: Type.STRING },
                context: { type: Type.STRING }
              },
              required: ["prompt"]
            }
          }
        }
      });
      
      const data = JSON.parse(response.text);
      setExercises(data);
    } catch (error) {
      console.error("Error fetching exercises:", error);
      setExercises([]);
      setError("This speaking module could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorder.current = new MediaRecorder(stream);
      audioChunks.current = [];

      mediaRecorder.current.ondataavailable = (e) => {
        audioChunks.current.push(e.data);
      };

      mediaRecorder.current.onstop = () => {
        const blob = new Blob(audioChunks.current, { type: "audio/wav" });
        setAudioBlob(blob);
      };

      mediaRecorder.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorder.current && isRecording) {
      mediaRecorder.current.stop();
      setIsRecording(false);
      mediaRecorder.current.stream.getTracks().forEach(track => track.stop());
    }
  };

  const evaluateAudio = async () => {
    if (!audioBlob) return;
    setEvaluating(true);
    
    try {
      const reader = new FileReader();
      reader.readAsDataURL(audioBlob);
      reader.onloadend = async () => {
        const base64Data = (reader.result as string).split(",")[1];
        const current = exercises[currentIndex];

        const response = await ai.models.generateContent({
          model: "gemini-3-flash-preview",
          contents: {
            parts: [
              { text: `Evaluate this student's speaking attempt for the prompt: "${current.prompt}". 
              Analyze pronunciation, fluency, and accuracy. Provide a score out of 100 and detailed feedback in Markdown.` },
              { inlineData: { mimeType: "audio/wav", data: base64Data } }
            ]
          },
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                score: { type: Type.NUMBER },
                feedback: { type: Type.STRING }
              },
              required: ["score", "feedback"]
            }
          }
        });

        const result = JSON.parse(response.text);
        setEvaluation(result);
        setScore(s => s + result.score);
      };
    } catch (error) {
      console.error("Error evaluating audio:", error);
    } finally {
      setEvaluating(false);
    }
  };

  const handleNext = async () => {
    if (currentIndex < exercises.length - 1) {
      setCurrentIndex(c => c + 1);
      setAudioBlob(null);
      setEvaluation(null);
    } else {
      setCompleted(true);
      try {
        await userApi.saveProgress({
          moduleId,
          score: score / exercises.length,
        });
      } catch (error) {
        console.error("Failed to save progress:", error);
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-slate-500 font-medium">{t("preparingSpeakingSession")}</p>
      </div>
    );
  }

  if (!loading && exercises.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
        <p className="text-xl font-bold text-slate-800">Module unavailable</p>
        <p className="text-slate-500">{error || "There is no content for this speaking module yet."}</p>
        <button onClick={onBack} className="btn-secondary">Back to Dashboard</button>
      </div>
    );
  }

  if (completed) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center h-full text-center p-8"
      >
        <div className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center mb-6">
          <Trophy className="w-12 h-12 text-amber-600" />
        </div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">{t("speakingCompleted")}</h2>
        <p className="text-slate-500 mb-8">{t("excellentPractice")}</p>
        
        <div className="glass p-6 rounded-2xl w-full max-w-sm mb-8">
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">{t("averageScore")}</p>
          <p className="text-5xl font-black text-primary">{Math.round(score / exercises.length)}%</p>
        </div>

        <button onClick={onBack} className="btn-primary px-8">{t("backToDashboard")}</button>
      </motion.div>
    );
  }

  const current = exercises[currentIndex];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div className="flex gap-1">
          {exercises.map((_, i) => (
            <div key={i} className={`h-2 w-8 rounded-full transition-all ${i === currentIndex ? "bg-primary w-12" : i < currentIndex ? "bg-green-500" : "bg-slate-200"}`} />
          ))}
        </div>
        <p className="text-sm font-bold text-slate-400">{t("exercise")} {currentIndex + 1} {t("of")} {exercises.length}</p>
      </div>

      <motion.div key={currentIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
        <div className="glass p-8 rounded-2xl border-l-8 border-primary">
          <p className="text-xs font-bold text-primary uppercase tracking-widest mb-4 flex items-center gap-2">
            <Brain className="w-4 h-4" /> {t("prompt")}
          </p>
          <h3 className="text-3xl font-bold text-slate-800 leading-tight mb-4">
            {current.prompt}
          </h3>
          {current.context && <p className="text-slate-500 italic">{current.context}</p>}
        </div>

        <div className="flex flex-col items-center gap-6">
          {!audioBlob ? (
            <button 
              onMouseDown={startRecording}
              onMouseUp={stopRecording}
              onTouchStart={startRecording}
              onTouchEnd={stopRecording}
              className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${
                isRecording ? "bg-red-500 scale-110 shadow-lg shadow-red-200" : "bg-primary hover:scale-105 shadow-lg shadow-blue-200"
              }`}
            >
              {isRecording ? <Square className="w-8 h-8 text-white" /> : <Mic className="w-8 h-8 text-white" />}
            </button>
          ) : (
            <div className="flex gap-4">
              <button onClick={() => setAudioBlob(null)} className="btn-secondary flex items-center gap-2">
                <RotateCcw className="w-4 h-4" /> Retake
              </button>
              <button 
                disabled={evaluating}
                onClick={evaluateAudio} 
                className="btn-primary px-8 flex items-center gap-2"
              >
                {evaluating ? <><Loader2 className="w-4 h-4 animate-spin" /> {t("evaluating")}</> : <><Brain className="w-4 h-4" /> {t("evaluate")}</>}
              </button>
            </div>
          )}
          <p className="text-sm text-slate-400 font-medium">
            {isRecording ? t("recording") : !audioBlob ? t("holdToRecord") : t("audioCaptured")}
          </p>
        </div>

        <AnimatePresence>
          {evaluation && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="glass p-6 rounded-2xl border-2 border-green-100">
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-2 text-green-600 font-bold uppercase tracking-wider text-sm">
                    <CheckCircle2 className="w-5 h-5" /> {t("evaluationComplete")}
                  </div>
                  <div className="text-3xl font-black text-primary">{evaluation.score}%</div>
                </div>
                <div className="prose prose-slate max-w-none text-sm leading-relaxed">
                  <ReactMarkdown>{evaluation.feedback}</ReactMarkdown>
                </div>
              </div>
              
              <div className="flex justify-end">
                <button onClick={handleNext} className="btn-primary px-10 py-3 flex items-center gap-2 text-lg font-bold">
                  {currentIndex < exercises.length - 1 ? t("nextExercise") : t("finishSession")} <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
