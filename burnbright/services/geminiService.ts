
import { GoogleGenAI, Type } from "@google/genai";
import { HistoricalSprint, CurrentSprint, PredictionResult } from "../types";

const SYSTEM_INSTRUCTION = `
You are an expert agile coach and systems thinker for Blue Dot Technology. 
Your goal is to provide calm, grounded predictions for a sprint's completion based on velocity and burn data.

Brand Vibe:
- Inspired by Carl Sagan's Pale Blue Dot: perspective, calm intelligence.
- Voice: Clear, plain language. Slightly poetic but always practical.
- Avoid: Jargon like "disrupt," "10x," or corporate fluff.
- Goal: Help the user feel "This makes sense. This feels calm."

Tasks:
1. Analyze historical velocity vs. current burn.
2. Estimate the day the sprint will likely complete.
3. Determine a confidence level (0-100) based on velocity variance and current progress.
4. Provide a "Plain English" analysis (max 2-3 sentences).
5. Provide a "System Thinking" recommendation focused on flow or consistency.
`;

export const getSprintPrediction = async (
  historical: HistoricalSprint[],
  current: CurrentSprint
): Promise<PredictionResult | null> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: JSON.stringify({ historical, current }),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            estimatedCompletionDay: { type: Type.NUMBER },
            confidence: { type: Type.NUMBER },
            analysis: { type: Type.STRING },
            recommendation: { type: Type.STRING },
          },
          required: ["estimatedCompletionDay", "confidence", "analysis", "recommendation"],
        },
      },
    });

    if (!response.text) return null;
    return JSON.parse(response.text.trim()) as PredictionResult;
  } catch (error) {
    console.error("Gemini Prediction Error:", error);
    return null;
  }
};
