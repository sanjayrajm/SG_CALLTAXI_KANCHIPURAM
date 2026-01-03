import { getAI } from "../aiConfig";

/**
 * SG NEURAL IMAGERY: Vehicle Visual Synthesis
 * Generates professional, tactical-themed images for the fleet.
 */
export const generateVehicleImage = async (vehicleType: string, models: string[]) => {
  if (!process.env.API_KEY) return null;
  
  const ai = getAI();
  const modelName = models[0] || vehicleType;
  
  const prompt = `A professional, high-end studio photograph of a clean, modern white ${modelName} taxi car. 
  The car should be the central focus on a dark, futuristic paved road with subtle neon yellow ambient lighting. 
  Cinematic lighting, 8k resolution, photorealistic, sleek automotive photography style. 
  No people, no clutter, minimalistic tactical aesthetic.`;

  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        aspectRatio: '1:1',
      },
    });

    if (response?.generatedImages?.[0]?.image?.imageBytes) {
      return `data:image/png;base64,${response.generatedImages[0].image.imageBytes}`;
    }
    
    console.warn("SG Neural Imagery: Synthesis returned restricted or empty payload.");
    return null;
  } catch (error) {
    console.error("SG Neural Imagery: Synthesis failed", error);
    return null;
  }
};