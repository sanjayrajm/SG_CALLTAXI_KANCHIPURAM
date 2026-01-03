
import { getAI } from "../aiConfig";

export interface InsightResult {
  text: string;
  sources: Array<{ title?: string; uri?: string }>;
}

/**
 * SG NEURAL CORE: Tactical Insight Service
 * Fetches AI-generated intelligence about specific mission nodes using Maps Grounding.
 */
export const getTempleInsight = async (templeName: string): Promise<InsightResult> => {
  const ai = getAI();
  const prompt = `Provide tactical travel tips for visiting ${templeName} in Kanchipuram. 
  Include: Best time to visit, dress code, parking status, and if it's a Paadal Petra Sivalayam or Divyadesam.
  Use real-time data to verify current conditions if possible.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }]
      }
    });

    const sources: Array<{ title?: string; uri?: string }> = [];
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    if (groundingMetadata?.groundingChunks) {
      groundingMetadata.groundingChunks.forEach(chunk => {
        if (chunk.maps) {
          sources.push({ 
            title: (chunk.maps as any).title || "Google Maps Node", 
            uri: (chunk.maps as any).uri 
          });
        }
      });
    }

    return {
      text: response.text || "Mission Intel: Location coordinates synchronized. Proceed with standard pilgrimage protocols.",
      sources
    };
  } catch (error) {
    console.error("SG Neural Insight Error:", error);
    return {
      text: "Mission Intel: Offline protocols active. Contact local dispatch for real-time crowd updates.",
      sources: []
    };
  }
};
