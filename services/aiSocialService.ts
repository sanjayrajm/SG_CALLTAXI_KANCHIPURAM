import { getAI } from "../aiConfig";
import { Type } from "@google/genai";

/**
 * SG NEURAL SOCIAL: Real-World Instagram Synchronizer
 * Uses gemini-3-flash with googleSearch to fetch ACTUAL profile data.
 */

export const syncInstagramProfile = async (url: string) => {
  if (!process.env.API_KEY) throw new Error("API_KEY_MISSING");
  
  const ai = getAI();
  const handle = url.split('instagram.com/')[1]?.split('/')[0] || 'sgcalltaxi';
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `ACTUAL BRAND AUDIT for Instagram Handle: @${handle}. 
      Use Google Search to find their LATEST bio, real follower count, and actual logo.
      Respond ONLY with a JSON block:
      {
        "username": "${handle}",
        "name": "Actual Display Name",
        "posts": "actual count",
        "followers": "actual followers e.g. 7.2K",
        "following": "actual following",
        "bioLines": ["actual line 1", "actual line 2"],
        "websiteUrl": "actual website",
        "profileImg": "A stable public URL to their profile photo or a high-res brand replacement",
        "highlights": [
          {"id": "h1", "label": "SERVICE", "img": "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=200", "icon": "🚖"},
          {"id": "h2", "label": "TEMPLE", "img": "https://images.unsplash.com/photo-1621259182978-fbf93132d53d?q=80&w=200", "icon": "🔱"}
        ]
      }`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            username: { type: Type.STRING },
            name: { type: Type.STRING },
            posts: { type: Type.STRING },
            followers: { type: Type.STRING },
            following: { type: Type.STRING },
            bioLines: { type: Type.ARRAY, items: { type: Type.STRING } },
            websiteUrl: { type: Type.STRING },
            profileImg: { type: Type.STRING },
            highlights: { 
              type: Type.ARRAY, 
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  label: { type: Type.STRING },
                  img: { type: Type.STRING },
                  icon: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("EMPTY_UPLINK_SIGNAL");
    }

    return JSON.parse(text);
  } catch (error) {
    console.error("Neural Real-Sync Fault:", error);
    // Return a structured fallback to prevent UI crashes
    return {
      username: handle,
      name: "SG Call Taxi",
      posts: "0",
      followers: "0",
      following: "0",
      bioLines: ["Neural signal lost.", "Please verify manual link."],
      websiteUrl: "https://www.sgcalltaxi.com/",
      profileImg: "https://sanjayrajm.github.io/SGCALLTAXI-LOGO/logo.png",
      highlights: []
    };
  }
};

export const decodeInstagramUrl = async (url: string) => {
  if (!process.env.API_KEY) throw new Error("API_KEY_MISSING");
  
  const ai = getAI();
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `DECODE REAL INSTAGRAM REEL/POST: ${url}
      Perform a deep search to find the ACTUAL CAPTION, REAL VIEW COUNT, and REAL LIKES.
      Determine if a direct public video source (MP4) is detectable via known public mirrors like yt-mate indexing.
      Respond ONLY with a JSON block:
      {
        "label": "ACTUAL CAPTION SNIPPET",
        "views": "REAL COUNT",
        "likes": "REAL LIKES",
        "type": "reel" or "post",
        "suggestedImg": "ACTUAL THUMBNAIL URL",
        "videoUrl": "DIRECT MP4 URL IF FOUND, ELSE NULL"
      }`,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            label: { type: Type.STRING },
            views: { type: Type.STRING },
            likes: { type: Type.STRING },
            type: { type: Type.STRING },
            suggestedImg: { type: Type.STRING },
            videoUrl: { type: Type.STRING, nullable: true }
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;

    try {
      return JSON.parse(text);
    } catch (parseError) {
      console.warn("Malformed Signal JSON, using heuristic recovery.");
      return null;
    }
  } catch (error) {
    console.error("Neural Media Fault:", error);
    return null;
  }
};