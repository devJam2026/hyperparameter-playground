import { ModelProvider, GenerateInput, GenerateOutput } from './providerTypes';
import { MockProvider } from './mockProvider';
import { GeminiProvider } from './geminiProvider';
import { OpenAIProvider } from './openaiProvider';
import { OllamaProvider } from './ollamaProvider';

// Instantiated singletons
const mockProvider = new MockProvider();
const geminiProvider = new GeminiProvider();
const openaiProvider = new OpenAIProvider();
const ollamaProvider = new OllamaProvider();

/**
 * Returns the correct provider based on the selected model name.
 */
export function getProviderForModel(model: string): ModelProvider {
  const m = model.toLowerCase();

  // Gemini models
  if (m.startsWith('gemini-')) {
    return geminiProvider;
  }

  // OpenAI models
  if (m.startsWith('gpt-4o')) {
    return openaiProvider;
  }

  // Ollama models (common local configurations)
  if (m === 'llama3' || m === 'mistral' || m === 'phi3' || m.startsWith('ollama-')) {
    return ollamaProvider;
  }

  // Fallback to local simulator for mock models or custom entries
  return mockProvider;
}

/**
 * Executes a text generation run routing to the appropriate provider.
 */
export async function generateCompletion(input: GenerateInput): Promise<GenerateOutput> {
  const provider = getProviderForModel(input.model);
  
  // If the model is an Ollama local model, make sure we clean up the model name prefix if present
  let cleanInput = { ...input };
  if (provider.id === 'ollama' && input.model.startsWith('ollama-')) {
    cleanInput.model = input.model.replace('ollama-', '');
  }

  return await provider.generate(cleanInput);
}
