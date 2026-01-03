import { GoogleGenAI } from "@google/genai";

/**
 * SG NEURAL CORE: Tactical Chat Intelligence
 * Handles general text queries about the fleet, Kanchipuram, or travel.
 */

export const getTacticalChatResponse = async (userMessage: string) => {
  if (!process.env.API_KEY) return "Grid Link Error: API Key Missing.";

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userMessage,
      config: {
        systemInstruction: "You are the SG Call Taxi Virtual Dispatcher. Provide brief, elite, and helpful travel intelligence for Kanchipuram and Tamil Nadu. Be professional and tactical.",
        temperature: 0.7,
        topP: 0.9,
      }
    });

    return response.text || "Neural connection timed out. Retry transmission.";
  } catch (error) {
    console.error("Neural Chat Fault:", error);
    return "Tactical signal lost. Check grid connection.";
  }
};
