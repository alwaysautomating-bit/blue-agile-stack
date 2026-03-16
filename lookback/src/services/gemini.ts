import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

// Initialize the Gemini API client
// We use lazy initialization to avoid crashing if the key is missing during build/test
let aiClient: GoogleGenAI | null = null;

function getAiClient() {
  if (!aiClient) {
    if (!apiKey) {
      console.warn("GEMINI_API_KEY is not set. AI features will be disabled.");
      return null;
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

export async function analyzeRetrospective(
  feedback: { type: string; content: string }[]
) {
  const client = getAiClient();
  if (!client) return { summary: "AI features disabled.", sentiment: "neutral", actionItems: [] };

  const prompt = `
    Analyze the following retrospective feedback for an agile team.
    
    Feedback:
    ${JSON.stringify(feedback, null, 2)}

    Please provide:
    1. A brief summary of the main themes (max 2 sentences).
    2. The overall sentiment (positive, neutral, negative).
    3. A list of 3 suggested action items based on the "Stop" and "Start" feedback.

    Return the response in JSON format with keys: "summary", "sentiment", "actionItems".
  `;

  try {
    const response = await client.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    let text = response.text;
    if (!text) return { summary: "No response from AI.", sentiment: "neutral", actionItems: [] };
    
    // Strip markdown code blocks if present
    text = text.replace(/^```json\s*/, "").replace(/\s*```$/, "");

    return JSON.parse(text);
  } catch (error) {
    console.error("Error analyzing retrospective:", error);
    return { 
      summary: "Error analyzing feedback.", 
      sentiment: "neutral", 
      actionItems: [] 
    };
  }
}
