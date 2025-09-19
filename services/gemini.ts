
import { GoogleGenAI } from '@google/genai';
import type { LLMProvider, GenerateContentOptions } from '../types';

export class GeminiProvider implements LLMProvider {
  private ai: GoogleGenAI | null;
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
    if (this.isConfigured()) {
      this.ai = new GoogleGenAI({ apiKey });
    } else {
      this.ai = null;
    }
  }
  
  isConfigured(): boolean {
    return !!this.apiKey;
  }

  async generateContent(options: GenerateContentOptions): Promise<{ text: string; }> {
    if (!this.ai) {
      throw new Error("Gemini provider is not configured. Please provide an API key.");
    }

    const { model, prompt, systemInstruction, jsonResponseSchema } = options;

    interface GeminiGenerateContentConfig {
      systemInstruction?: string;
      responseMimeType?: string;
      responseSchema?: object;
    }
    
    const config: GeminiGenerateContentConfig = {};
    if (systemInstruction) {
      config.systemInstruction = systemInstruction;
    }
    if (jsonResponseSchema) {
      config.responseMimeType = "application/json";
      config.responseSchema = jsonResponseSchema;
    }

    try {
      const response = await this.ai.models.generateContent({
        model: model,
        contents: prompt,
        ...(Object.keys(config).length > 0 && { config }),
      });

      return { text: response.text };
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      throw new Error(`Gemini API request failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}
