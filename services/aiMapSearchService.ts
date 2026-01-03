
import { getAI } from "../aiConfig";

export interface MapSearchResult {
  text: string;
  sources: Array<{ title?: string; uri?: string }>;
}

/**
 * SG NEURAL CORE: Place Discovery Engine
 * Uses Gemini 2.5 and Google Maps grounding to find real-world locations.
 */
export const searchNeuralGrid = async (
  query: string, 
  userLocation?: { lat: number; lng: number }
): Promise<MapSearchResult> => {
  if (!query) return { text: "", sources: [] };
  
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `SEARCH MISSION: ${query} in or near Kanchipuram/Tamil Nadu. 
      Identify 3-5 relevant locations with brief tactical descriptions.`,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: userLocation ? {
          retrievalConfig: {
            latLng: {
              latitude: userLocation.lat,
              longitude: userLocation.lng
            }
          }
        } : undefined
      }
    });

    const sources: Array<{ title?: string; uri?: string }> = [];
    const metadata = response.candidates?.[0]?.groundingMetadata;
    if (metadata?.groundingChunks) {
      metadata.groundingChunks.forEach(chunk => {
        if (chunk.maps) {
          sources.push({ 
            title: (chunk.maps as any).title, 
            uri: (chunk.maps as any).uri 
          });
        }
      });
    }

    return {
      text: response.text || "No nodes found in specified sector.",
      sources
    };
  } catch (error) {
    console.error("Neural Search Fault:", error);
    return { text: "Signal lost during grid scan.", sources: [] };
  }
};
