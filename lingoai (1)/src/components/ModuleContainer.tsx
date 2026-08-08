import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Loader2, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  RotateCcw, 
  Trophy,
  Mic,
  Volume2,
  Play,
  Pause,
  Square
} from "lucide-react";
import { GoogleGenAI, Type } from "@google/genai";
import ReactMarkdown from "react-markdown";
import { userApi } from "../lib/api";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

interface Exercise {
  question: string;
  options?: string[];
  answer: string;
  explanation?: string;
  audioText?: string;
  context?: string;
}

export default function ModuleContainer({ moduleId, level, userId, onBack }: { moduleId: string, level: string, userId: string, onBack: () => void }) {
  const [loading, setLoading] = useState(true);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [userInput, setUserInput] = useState("");
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchExercises();
  }, [moduleId, level]);

  const fetchExercises = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate 5 ${level} level English ${moduleId.replace('_', ' ')} exercises. 
        Return them as a JSON array of objects with fields: question, options (if MCQ), answer, explanation.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                answer: { type: Type.STRING },
                explanation: { type: Type.STRING }
              },
              required: ["question", "answer"]
            }
          }
        }
      });
      
      const data = JSON.parse(response.text);
      setExercises(data);
    } catch (error) {
      console.error("Error fetching exercises:", error);
      setExercises([]);
      setError("This exercise could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  const handleCheck = () => {
    const current = exercises[currentIndex];
    const isRight = (selectedOption || userInput).toLowerCase().trim() === current.answer.toLowerCase().trim();
    setIsCorrect(isRight);
    if (isRight) setScore(s => s + 1);
    setFeedback(current.explanation || (isRight ? "Great job!" : `The correct answer was: ${current.answer}`));
  };

  const handleNext = async () => {
    if (currentIndex < exercises.length - 1) {
      setCurrentIndex(c => c + 1);
      setSelectedOption(null);
      setUserInput("");
      setIsCorrect(null);
      setFeedback("");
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
        <p className="text-slate-500 font-medium animate-pulse">Generating your personalized exercises...</p>
      </div>
    );
  }

  if (!loading && exercises.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
        <p className="text-xl font-bold text-slate-800">Module unavailable</p>
        <p className="text-slate-500">{error || "There is no content for this module yet."}</p>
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
        <h2 className="text-3xl font-bold text-slate-800 mb-2">Module Completed!</h2>
        <p className="text-slate-500 mb-8">You've finished the {moduleId.replace('_', ' ')} module.</p>
        
        <div className="glass p-6 rounded-2xl w-full max-w-sm mb-8">
          <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Your Score</p>
          <p className="text-5xl font-black text-primary">{Math.round((score / exercises.length) * 100)}%</p>
          <p className="text-slate-400 mt-2">{score} out of {exercises.length} correct</p>
        </div>

        <div className="flex gap-4">
          <button onClick={onBack} className="btn-secondary flex items-center gap-2">
            Back to Dashboard
          </button>
          <button onClick={() => {
            setCurrentIndex(0);
            setScore(0);
            setCompleted(false);
            fetchExercises();
          }} className="btn-primary flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> Try Again
          </button>
        </div>
      </motion.div>
    );
  }

  const current = exercises[currentIndex];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div className="flex gap-1">
          {exercises.map((_, i) => (
            <div 
              key={i} 
              className={`h-2 w-8 rounded-full transition-all ${
                i === currentIndex ? "bg-primary w-12" : 
                i < currentIndex ? "bg-green-500" : "bg-slate-200"
              }`} 
            />
          ))}
        </div>
        <p className="text-sm font-bold text-slate-400">Question {currentIndex + 1} of {exercises.length}</p>
      </div>

      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="space-y-8"
      >
        <div className="space-y-4">
          <h3 className="text-2xl font-bold text-slate-800 leading-relaxed">
            {current.question}
          </h3>
          {current.context && (
            <div className="p-4 bg-slate-50 border-l-4 border-primary rounded-r-xl italic text-slate-600">
              {current.context}
            </div>
          )}
        </div>

        <div className="space-y-3">
          {current.options ? (
            <div className="grid grid-cols-1 gap-3">
              {current.options.map((option, i) => (
                <button
                  key={i}
                  disabled={isCorrect !== null}
                  onClick={() => setSelectedOption(option)}
                  className={`w-full p-4 text-left rounded-xl border-2 transition-all flex items-center justify-between group ${
                    selectedOption === option 
                      ? "border-primary bg-blue-50 text-primary" 
                      : "border-slate-100 hover:border-slate-200 text-slate-700"
                  } ${
                    isCorrect !== null && option === current.answer ? "border-green-500 bg-green-50 text-green-700" : ""
                  } ${
                    isCorrect === false && selectedOption === option ? "border-red-500 bg-red-50 text-red-700" : ""
                  }`}
                >
                  <span className="font-medium">{option}</span>
                  {isCorrect !== null && option === current.answer && <CheckCircle2 className="w-5 h-5" />}
                  {isCorrect === false && selectedOption === option && <XCircle className="w-5 h-5" />}
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              <input 
                disabled={isCorrect !== null}
                className="input-field text-lg py-4"
                placeholder="Type your answer here..."
                value={userInput}
                onChange={e => setUserInput(e.target.value)}
              />
            </div>
          )}
        </div>

        <AnimatePresence>
          {isCorrect !== null && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-6 rounded-2xl ${isCorrect ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"}`}
            >
              <div className="flex items-center gap-2 mb-2 font-bold uppercase tracking-wider text-sm">
                {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                {isCorrect ? "Correct!" : "Incorrect"}
              </div>
              <div className="text-sm leading-relaxed prose prose-slate">
                <ReactMarkdown>{feedback}</ReactMarkdown>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-end pt-4">
          {isCorrect === null ? (
            <button 
              disabled={!selectedOption && !userInput}
              onClick={handleCheck}
              className="btn-primary px-8 py-3 flex items-center gap-2 text-lg font-bold"
            >
              Check Answer
            </button>
          ) : (
            <button 
              onClick={handleNext}
              className="btn-primary px-8 py-3 flex items-center gap-2 text-lg font-bold bg-slate-800 hover:bg-slate-900"
            >
              {currentIndex < exercises.length - 1 ? "Next Question" : "Finish Module"} <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
