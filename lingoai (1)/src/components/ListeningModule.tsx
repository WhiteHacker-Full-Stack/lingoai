import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Loader2, 
  Play, 
  Pause,
  Volume2, 
  Trophy, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  RotateCcw,
  Headphones
} from "lucide-react";
import { GoogleGenAI, Type, Modality } from "@google/genai";
import ReactMarkdown from "react-markdown";
import { useTranslation } from "../lib/LanguageContext";
import { userApi } from "../lib/api";
import type { LearningContent } from "../lib/types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function ListeningModule({ moduleId, level, userId, onBack }: { moduleId: string, level: string, userId: string, onBack: () => void }) {
  const t = useTranslation();
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const [loading, setLoading] = useState(true);
  const [exercises, setExercises] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [userInput, setUserInput] = useState("");
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [generatingAudio, setGeneratingAudio] = useState(false);
  const [contentItems, setContentItems] = useState<LearningContent[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchExercises();
  }, [moduleId, level]);

  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, []);

  const fetchExercises = async () => {
    setLoading(true);
    setError("");
    try {
      if (moduleId === "audio_text") {
        const items = await userApi.listLearningContent(moduleId, level);
        setContentItems(items);
        setExercises(items.map((item) => ({
          textToSpeak: item.transcript,
          question: item.instructions || "Listen to the audio and type exactly what you hear.",
          answer: item.transcript,
          explanation: item.explanation || `Expected transcription: ${item.transcript}`,
          audioUrl: item.audioUrl,
          title: item.title,
        })));
        return;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate 3 ${level} level English ${moduleId.replace('_', ' ')} exercises. 
        Return them as a JSON array of objects with fields: textToSpeak (the audio content), question (what the user should do), answer, explanation.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                textToSpeak: { type: Type.STRING },
                question: { type: Type.STRING },
                answer: { type: Type.STRING },
                explanation: { type: Type.STRING }
              },
              required: ["textToSpeak", "question", "answer"]
            }
          }
        }
      });
      
      const data = JSON.parse(response.text);
      setExercises(data);
    } catch (error) {
      console.error("Error fetching exercises:", error);
      setExercises([]);
      setError("This module is currently unavailable. Please try again later or ask the admin to add content.");
    } finally {
      setLoading(false);
    }
  };

  const stopAudio = () => {
    if (htmlAudioRef.current) {
      htmlAudioRef.current.pause();
      htmlAudioRef.current.currentTime = 0;
      htmlAudioRef.current = null;
    }

    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch {
        // Ignore double-stop errors.
      }
      audioSourceRef.current.disconnect();
      audioSourceRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    setIsPlaying(false);
  };

  const generateAudio = async (text: string, storedAudioUrl?: string) => {
    if (isPlaying) {
      stopAudio();
      return;
    }

    if (storedAudioUrl) {
      stopAudio();
      const audio = new Audio(storedAudioUrl);
      htmlAudioRef.current = audio;
      audio.onplay = () => setIsPlaying(true);
      audio.onended = () => {
        htmlAudioRef.current = null;
        setIsPlaying(false);
      };
      audio.onerror = () => {
        htmlAudioRef.current = null;
        setIsPlaying(false);
        setError("The audio file could not be played. Please contact the admin.");
      };
      await audio.play().catch((playbackError) => {
        console.error("Error playing stored audio:", playbackError);
        setError("The audio file could not be played. Please contact the admin.");
      });
      return;
    }

    setGeneratingAudio(true);
    try {
      stopAudio();
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const binary = atob(base64Audio);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        audioContextRef.current = audioCtx;
        const float32Data = new Float32Array(bytes.length / 2);
        const view = new DataView(bytes.buffer);
        for (let i = 0; i < float32Data.length; i++) {
          float32Data[i] = view.getInt16(i * 2, true) / 32768;
        }
        const buffer = audioCtx.createBuffer(1, float32Data.length, 24000);
        buffer.getChannelData(0).set(float32Data);
        const source = audioCtx.createBufferSource();
        audioSourceRef.current = source;
        source.buffer = buffer;
        source.connect(audioCtx.destination);
        source.onended = () => {
          audioSourceRef.current = null;
          setIsPlaying(false);
        };
        source.start();
        setIsPlaying(true);
      }
    } catch (error) {
      console.error("Error generating audio:", error);
    } finally {
      setGeneratingAudio(false);
    }
  };

  const handleCheck = () => {
    const current = exercises[currentIndex];
    const isRight = userInput.toLowerCase().trim() === current.answer.toLowerCase().trim();
    setIsCorrect(isRight);
    if (isRight) setScore(s => s + 1);
  };

  const handleInputChange = (value: string) => {
    setUserInput(value);
    if (isCorrect !== null) {
      setIsCorrect(null);
    }
  };

  const handleNext = async () => {
    if (currentIndex < exercises.length - 1) {
      stopAudio();
      setCurrentIndex(c => c + 1);
      setUserInput("");
      setIsCorrect(null);
    } else {
      setCompleted(true);
      try {
        await userApi.saveProgress({
          moduleId,
          score: ((score + (isCorrect ? 1 : 0)) / exercises.length) * 100,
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
        <p className="text-slate-500 font-medium">{t("preparingSession")}</p>
      </div>
    );
  }

  if (!loading && exercises.length === 0) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="glass p-10 rounded-3xl text-center space-y-4">
          <Headphones className="w-12 h-12 text-primary mx-auto" />
          <h3 className="text-2xl font-bold text-slate-800">No content yet</h3>
          <p className="text-slate-500">
            {moduleId === "audio_text"
              ? "This listening module needs audio content from the admin before students can use it."
              : error || "We could not load this listening exercise right now."}
          </p>
          <button onClick={onBack} className="btn-secondary px-8">Back to Dashboard</button>
        </div>
      </div>
    );
  }

  if (completed) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center justify-center h-full text-center p-8">
        <div className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center mb-6"><Trophy className="w-12 h-12 text-amber-600" /></div>
        <h2 className="text-3xl font-bold text-slate-800 mb-2">{t("listeningCompleted")}</h2>
        <p className="text-slate-500 mb-8">{t("greatJobListening")}</p>
        <div className="glass p-6 rounded-2xl w-full max-w-sm mb-8">
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">{t("yourScore")}</p>
          <p className="text-5xl font-black text-primary">{Math.round((score / exercises.length) * 100)}%</p>
        </div>
        <button onClick={onBack} className="btn-primary px-8">{t("backToDashboard")}</button>
      </motion.div>
    );
  }

  const current = exercises[currentIndex];
  const currentContent = contentItems[currentIndex];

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

      <motion.div key={currentIndex} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 text-center">
        <div className="glass p-12 rounded-3xl flex flex-col items-center gap-8">
          <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center relative">
            <Headphones className="w-10 h-10 text-primary" />
            {isPlaying && (
              <motion.div 
                animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="absolute inset-0 bg-primary rounded-full"
              />
            )}
          </div>
          
          <div className="space-y-2">
            {currentContent?.title && (
              <p className="text-sm font-bold uppercase tracking-wider text-primary">{currentContent.title}</p>
            )}
            <h3 className="text-2xl font-bold text-slate-800">{current.question}</h3>
            <p className="text-slate-500">{t("listenCarefully")}</p>
          </div>

          <button 
            disabled={generatingAudio}
            onClick={() => generateAudio(current.textToSpeak, current.audioUrl)}
            className="btn-primary px-10 py-4 flex items-center gap-3 text-lg font-bold shadow-xl shadow-blue-100"
          >
            {generatingAudio ? <><Loader2 className="w-5 h-5 animate-spin" /> {t("generating")}</> : isPlaying ? <><Pause className="w-5 h-5" /> Stop Audio</> : <><Play className="w-5 h-5" /> {t("playAudio")}</>}
          </button>
          {error && <p className="text-sm text-red-500">{error}</p>}
        </div>

        <div className="space-y-6">
          <input 
            className="input-field text-xl py-6 text-center"
            placeholder={t("typeWhatYouHeard")}
            value={userInput}
            onChange={e => handleInputChange(e.target.value)}
          />

          <AnimatePresence>
            {isCorrect !== null && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className={`p-6 rounded-2xl text-left ${isCorrect ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}>
                <div className="flex items-center gap-2 mb-2 font-bold uppercase tracking-wider text-sm">
                  {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                  {isCorrect ? t("correct") : t("incorrect")}
                </div>
                <p className="text-sm font-medium mb-2">{t("correctAnswerWas")} <span className="font-bold">{current.answer}</span></p>
                <div className="text-sm opacity-80 prose prose-slate">
                  <ReactMarkdown>{current.explanation}</ReactMarkdown>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex justify-center pt-4">
            {isCorrect === null ? (
              <div className="flex gap-3">
                <button disabled={!userInput} onClick={handleCheck} className="btn-primary px-12 py-3 text-lg font-bold">{t("checkAnswer")}</button>
                <button onClick={() => handleInputChange("")} className="btn-secondary px-8 py-3 text-lg font-bold">Clear</button>
              </div>
            ) : (
              <div className="flex gap-3">
                <button onClick={() => handleInputChange("")} className="btn-secondary px-8 py-3 text-lg font-bold">Try Again</button>
                <button onClick={handleNext} className="btn-primary px-12 py-3 flex items-center gap-2 text-lg font-bold bg-slate-800 hover:bg-slate-900">
                  {currentIndex < exercises.length - 1 ? t("nextExercise") : t("finishModule")} <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
