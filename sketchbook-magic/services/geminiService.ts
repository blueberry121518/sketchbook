import { GoogleGenAI } from "@google/genai";
import { ArtStyle } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Enhances a simple user narrative into a descriptive visual prompt based on the selected style.
 */
export const enhancePrompt = async (narrative: string, style: ArtStyle): Promise<string> => {
  if (!narrative.trim()) return `A whimsical ${style} illustration.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", // Fast model for text
      contents: `
        Act as an art director. I need a descriptive image prompt for an AI image generator.
        
        User Narrative: "${narrative}"
        Art Style: "${style}"
        
        Task: Convert the narrative into a concise, visually descriptive prompt that captures the essence of the story in the requested style. 
        Focus on lighting, texture, and mood. 
        Output ONLY the prompt text. Do not add quotes or markdown.
      `,
    });
    return response.text?.trim() || narrative;
  } catch (error) {
    console.error("Error enhancing prompt:", error);
    return `${style} illustration of ${narrative}`;
  }
};

/**
 * Generates an illustration using the user's sketch as a structural reference.
 * Uses gemini-2.5-flash-image (Nano Banana).
 */
export const generateIllustration = async (
  sketchBase64: string,
  enhancedPrompt: string
): Promise<string> => {
  try {
    // Strip the prefix if present (e.g., "data:image/png;base64,")
    const cleanBase64 = sketchBase64.replace(/^data:image\/(png|jpeg|jpg);base64,/, "");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image", // Nano Banana
      contents: {
        parts: [
          {
            text: `${enhancedPrompt}. High quality, detailed. Strictly follow the composition of the provided sketch.`,
          },
          {
            inlineData: {
              mimeType: "image/png",
              data: cleanBase64,
            },
          },
        ],
      },
    });

    // Extract the image from the response
    for (const part of response.candidates?.[0]?.content?.parts || []) {
        if (part.inlineData) {
            return `data:image/png;base64,${part.inlineData.data}`;
        }
    }
    
    throw new Error("No image data found in response");

  } catch (error) {
    console.error("Error generating illustration:", error);
    throw error;
  }
};