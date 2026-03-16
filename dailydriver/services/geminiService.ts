
import { GoogleGenAI, Type } from "@google/genai";
import { StandupInsights } from "../types";

export const getDailyFocus = async (): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Provide a single, short, grounding sentence for a team about to start their daily standup. Use the 'Blue Dot Technology' voice: calm, grounded, systems-thinking, and slightly poetic but practical. Avoid hype. Focus on connection or clarity.",
      config: {
        temperature: 0.7,
        maxOutputTokens: 60,
      },
    });
    return response.text?.trim() || "Find clarity in the connection of your tasks today.";
  } catch (error) {
    console.error("Gemini insight error:", error);
    return "The system finds its strength in the continuity of our individual efforts.";
  }
};

export const generateStandupNotes = async (audioBase64: string, mimeType: string): Promise<StandupInsights> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          inlineData: {
            mimeType: mimeType,
            data: audioBase64,
          },
        },
        {
          text: `You are a Standup Signal Processor. Analyze this standup audio and extract actionable signals.
          Return a JSON object with the following structure:
          {
            "summary": "A concise, actionable team debrief (e.g., 'Team aligned on goals, 1 blocker surfaced')",
            "blockers": [{"owner": "Name", "issue": "Description of blocker"}],
            "followUps": ["List of specific follow-up actions needed"],
            "health": "Strong" or "Attention needed",
            "healthReason": "Brief explanation for the health status"
          }
          Focus on discipline, signal detection, and respect for time. Avoid vanity metrics.`,
        },
      ],
      config: {
        responseMimeType: "application/json",
      },
    });
    
    const text = response.text || "{}";
    return JSON.parse(text) as StandupInsights;
  } catch (error) {
    console.error("Error generating standup notes:", error);
    return {
      summary: "System encountered an error during signal processing.",
      blockers: [],
      followUps: [],
      health: 'Attention needed',
      healthReason: 'Processing failure'
    };
  }
};
