import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateExercise(module: string, level: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a ${level} level English ${module} exercise in JSON format.`,
    config: {
      responseMimeType: "application/json",
      systemInstruction: "You are an expert English teacher. Generate high-quality exercises for students."
    }
  });
  return JSON.parse(response.text);
}

export async function evaluateSpeaking(audioBase64: string, text: string) {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { text: `Evaluate the pronunciation of this audio compared to the text: "${text}". Provide feedback and a score out of 100.` },
        { inlineData: { mimeType: "audio/wav", data: audioBase64 } }
      ]
    },
    config: {
      responseMimeType: "application/json",
      systemInstruction: "You are an expert English pronunciation coach."
    }
  });
  return JSON.parse(response.text);
}
