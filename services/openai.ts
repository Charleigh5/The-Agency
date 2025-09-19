
import type { LLMProvider, GenerateContentOptions } from '../types';

export class OpenAIProvider implements LLMProvider {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  isConfigured(): boolean {
    return !!this.apiKey;
  }

  async generateContent(options: GenerateContentOptions): Promise<{ text: string; }> {
    console.warn("OpenAIProvider is not fully implemented. Returning mock data.");
    
    if (!this.isConfigured()) {
        throw new Error("OpenAI provider is not configured. Please provide an API key in the settings.");
    }
      
    // Simulate an API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    let mockResponse = `This is a mock response from the OpenAIProvider for the prompt: "${options.prompt.substring(0, 100)}..."`;

    if (options.jsonResponseSchema) {
      mockResponse = JSON.stringify({
        "next_agent_id": "pm"
      }, null, 2);
    }
    
    return { text: mockResponse };
  }
}
