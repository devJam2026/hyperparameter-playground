import { ModelProvider, GenerateInput, GenerateOutput } from './providerTypes';

export class OllamaProvider implements ModelProvider {
  id = 'ollama';
  name = 'Ollama (Local)';

  async generate(input: GenerateInput): Promise<GenerateOutput> {
    const startTime = Date.now();
    const { prompt, systemPrompt, model, hyperparameters } = input;

    // Ollama typically runs on localhost port 11434
    const endpoint = 'http://localhost:11434/api/chat';

    const messages: { role: string; content: string }[] = [];
    if (systemPrompt && systemPrompt.trim() !== '') {
      messages.push({ role: 'system', content: systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    const reqBody: {
      model: string;
      messages: { role: string; content: string }[];
      stream: boolean;
      options: {
        temperature: number;
        top_p: number;
        num_predict: number;
        top_k?: number;
        frequency_penalty?: number;
        presence_penalty?: number;
        stop?: string[];
        seed?: number;
      };
    } = {
      model: model, // e.g. llama3, mistral
      messages: messages,
      stream: false,
      options: {
        temperature: hyperparameters.temperature,
        top_p: hyperparameters.topP,
        num_predict: hyperparameters.maxTokens,
      }
    };

    // Include advanced parameters inside Ollama's options block
    if (hyperparameters.topK !== undefined) {
      reqBody.options.top_k = hyperparameters.topK;
    }
    if (hyperparameters.frequencyPenalty !== undefined) {
      reqBody.options.frequency_penalty = hyperparameters.frequencyPenalty;
    }
    if (hyperparameters.presencePenalty !== undefined) {
      reqBody.options.presence_penalty = hyperparameters.presencePenalty;
    }
    if (hyperparameters.stopSequences && hyperparameters.stopSequences.length > 0) {
      reqBody.options.stop = hyperparameters.stopSequences;
    }
    if (hyperparameters.seed !== undefined) {
      reqBody.options.seed = hyperparameters.seed;
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reqBody),
      });

      if (!response.ok) {
        throw new Error(`Ollama Server Error: HTTP ${response.status}. Please make sure Ollama is running locally (e.g. 'ollama serve' in terminal) and model '${model}' is pulled.`);
      }

      const resJson = await response.json();
      const outputText = resJson.message?.content || '';

      // Ollama uses prompt_eval_count (input tokens) and eval_count (output tokens)
      const inputTokens = resJson.prompt_eval_count || 0;
      const outputTokens = resJson.eval_count || 0;
      const totalTokens = inputTokens + outputTokens;

      const latencyMs = Date.now() - startTime;

      return {
        output: outputText,
        usage: {
          inputTokens,
          outputTokens,
          totalTokens,
        },
        latencyMs,
        modelUsed: model,
        providerUsed: `Ollama (${model})`,
        costEstimate: 0, // Local running is free
      };
    } catch (error) {
      console.error('Ollama generate call encountered an error:', error);
      // Re-throw a friendly error
      if (error instanceof Error && (error.message.includes('fetch failed') || error.message.includes('Failed to fetch'))) {
        throw new Error('Could not connect to Ollama local server. Please ensure Ollama is installed and running at http://localhost:11434, and that CORS is enabled if accessing directly.');
      }
      throw error;
    }
  }
}
