
import type { LLMProvider, LLMProviderName, ApiKeys, GenerateContentOptions } from '../types';
import { GeminiProvider } from './gemini';
import { OpenAIProvider } from './openai';
import { AnthropicProvider } from './anthropic';
import { OpenRouterProvider } from './openrouter';

export class LLMService implements LLMProvider {
  private provider: LLMProvider;
  public providerName: LLMProviderName;

  private static instances: Partial<Record<LLMProviderName, LLMProvider>> = {};

  constructor(providerName: LLMProviderName, apiKeys: ApiKeys) {
    this.providerName = providerName;
    this.provider = this.getInstance(providerName, apiKeys);
  }
  
  private getInstance(providerName: LLMProviderName, apiKeys: ApiKeys): LLMProvider {
    const apiKey = apiKeys[providerName] || '';

    // Simple caching to avoid re-instantiation if the key hasn't changed.
    // A more robust solution might involve a key change check.
    if (!LLMService.instances[providerName] || (LLMService.instances[providerName] as any).apiKey !== apiKey) {
        switch (providerName) {
            case 'gemini':
                LLMService.instances.gemini = new GeminiProvider(apiKey);
                break;
            case 'openai':
                LLMService.instances.openai = new OpenAIProvider(apiKey);
                break;
            case 'anthropic':
                LLMService.instances.anthropic = new AnthropicProvider(apiKey);
                break;
            case 'openrouter':
                LLMService.instances.openrouter = new OpenRouterProvider(apiKey);
                break;
            default:
                throw new Error(`Unsupported LLM provider: ${providerName}`);
        }
    }
    return LLMService.instances[providerName]!;
  }

  isConfigured(): boolean {
    return this.provider.isConfigured();
  }

  async generateContent(options: GenerateContentOptions): Promise<{ text: string; }> {
    // Override model for providers that don't use the one from settings directly
    let providerOptions = { ...options };
    if (this.providerName === 'gemini') {
        providerOptions.model = 'gemini-2.5-flash';
    }
    
    return this.provider.generateContent(providerOptions);
  }
}
