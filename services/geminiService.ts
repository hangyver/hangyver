import { GoogleGenAI, Modality } from "@google/genai";
import { GeminiResponse } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY is not set in environment variables. Using a placeholder. The app will not function correctly without a valid API key.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY || "YOUR_API_KEY_HERE" });

function fileToGenerativePart(base64: string, mimeType: string) {
  return {
    inlineData: {
      data: base64,
      mimeType,
    },
  };
}

export const editImageWithGemini = async (
  prompt: string,
  imageBase64: string,
  mimeType: string
): Promise<GeminiResponse> => {
  try {
    const imagePart = fileToGenerativePart(imageBase64, mimeType);
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [imagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    let imageUrl: string | null = null;
    let text: string | null = null;

    if (response.candidates && response.candidates[0].content.parts) {
       for (const part of response.candidates[0].content.parts) {
        if (part.text) {
          text = part.text;
        } else if (part.inlineData) {
          const base64ImageBytes: string = part.inlineData.data;
          imageUrl = `data:${part.inlineData.mimeType};base64,${base64ImageBytes}`;
        }
      }
    }

    if (!imageUrl) {
        throw new Error("API did not return an image. It might have been blocked due to safety policies.");
    }

    return { imageUrl, text };
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        return Promise.reject(new Error(`Failed to generate image: ${error.message}`));
    }
    return Promise.reject(new Error("An unknown error occurred while generating the image."));
  }
};

export const suggestPromptWithGemini = async (
  basePrompt: string,
  userInstruction: string,
  imageBase64?: string,
  mimeType?: string
): Promise<string> => {
  try {
    const systemInstruction = "You are an expert prompt engineer for an advanced image generation AI. Your task is to take a base prompt, user instructions, and an optional reference image, and create a new, improved, and highly detailed prompt. The new prompt should be creative, descriptive, and provide clear instructions for the image generation model to produce a high-quality, specific, and visually stunning result. Respond ONLY with the generated prompt text, without any introductory phrases, explanations, markdown formatting, or code fences.";

    const textPrompt = `Based on the following information, generate an improved and detailed prompt for image generation.

**Base Prompt:**
${basePrompt}

**User's Instructions:**
${userInstruction || 'No specific instructions provided.'}

${imageBase64 ? "**Reference Image:**\nA reference image is provided. Analyze it to understand the context, subject, style, and composition, and incorporate relevant details into the new prompt." : ""}

Generate the new prompt now.`;

    const textPart = { text: textPrompt };
    // FIX: Explicitly type `parts` to allow both text and image parts.
    // When initialized with only `textPart`, TypeScript infers a narrow type `{text: string}[]`,
    // causing an error when conditionally adding an image part later.
    const parts: ({ text: string; } | { inlineData: { data: string; mimeType: string; }; })[] = [textPart];

    if (imageBase64 && mimeType) {
      const imagePart = fileToGenerativePart(imageBase64, mimeType);
      parts.unshift(imagePart);
    }
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: parts },
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.7,
        },
    });

    if (response.text) {
        return response.text.trim();
    } else {
        throw new Error("AI did not return a suggested prompt. It might have been blocked due to safety policies.");
    }
  } catch (error) {
    console.error("Error calling Gemini API for prompt suggestion:", error);
    if (error instanceof Error) {
        return Promise.reject(new Error(`Failed to suggest prompt: ${error.message}`));
    }
    return Promise.reject(new Error("An unknown error occurred while suggesting a prompt."));
  }
};
