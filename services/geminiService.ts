
import { GoogleGenAI, Modality } from "@google/genai";
import { LandmarkInfo } from "../types";

const API_KEY = process.env.API_KEY || "";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: API_KEY });
  }

  /**
   * Identifies the landmark from the image using gemini-3-pro-preview
   */
  async identifyLandmark(base64Image: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Image.split(',')[1], mimeType: 'image/jpeg' } },
          { text: "Identify the landmark or specific location in this photo of Ostuni, Italy. Only return the name of the landmark." }
        ]
      }
    });
    return response.text?.trim() || "Unknown Landmark";
  }

  /**
   * Fetches detailed history using gemini-3-flash-preview with search grounding
   */
  async getLandmarkDetails(landmarkName: string): Promise<LandmarkInfo> {
    const response = await this.ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Provide a detailed history and interesting facts about '${landmarkName}' in Ostuni, Puglia. Also include a short one-sentence summary.`,
      config: {
        tools: [{ googleSearch: {} }]
      }
    });

    const text = response.text || "No details found.";
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    const sources = chunks
      .filter(chunk => chunk.web)
      .map(chunk => ({
        title: chunk.web?.title || "Source",
        uri: chunk.web?.uri || ""
      }));

    // Split text into summary and detailed
    const lines = text.split('\n').filter(l => l.trim().length > 0);
    const summary = lines[0] || "";
    const history = text;

    return {
      name: landmarkName,
      shortDescription: summary,
      detailedHistory: history,
      sources: sources
    };
  }

  /**
   * Generates audio narration for the landmark description
   */
  async generateNarration(text: string): Promise<string> {
    const response = await this.ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Narrate the following description of an Ostuni landmark with an elegant, warm travel guide voice: ${text.substring(0, 500)}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) throw new Error("No audio generated");
    return base64Audio;
  }
}
