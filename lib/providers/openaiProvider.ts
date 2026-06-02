import { ModelProvider, GenerateInput, GenerateOutput } from './providerTypes';

export class OpenAIProvider implements ModelProvider {
  id = 'openai';
  name = 'OpenAI';

  async generate(input: GenerateInput): Promise<GenerateOutput> {
    const startTime = Date.now();
    const { prompt, systemPrompt, model, hyperparameters, clientApiKey } = input;

    const apiKey = clientApiKey || process.env.OPENAI_API_KEY;

    if (!apiKey) {
      throw new Error('OpenAI API key is not configured. Please supply a key in the settings panel or set OPENAI_API_KEY in your environment.');
    }

    const endpoint = 'https://api.openai.com/v1/chat/completions';

    // Map system instruction and user prompts
    const messages: { role: string; content: string }[] = [];
    if (systemPrompt && systemPrompt.trim() !== '') {
      messages.push({ role: 'system', content: systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    const reqBody: {
      model: string;
      messages: { role: string; content: string }[];
      temperature: number;
      top_p: number;
      max_tokens: number;
      frequency_penalty?: number;
      presence_penalty?: number;
      stop?: string[];
      seed?: number;
    } = {
      model: model, // e.g. gpt-4o-mini
      messages: messages,
      temperature: hyperparameters.temperature,
      top_p: hyperparameters.topP,
      max_tokens: hyperparameters.maxTokens,
    };

    // Include advanced parameters
    if (hyperparameters.frequencyPenalty !== undefined) {
      reqBody.frequency_penalty = hyperparameters.frequencyPenalty;
    }
    if (hyperparameters.presencePenalty !== undefined) {
      reqBody.presence_penalty = hyperparameters.presencePenalty;
    }
    if (hyperparameters.stopSequences && hyperparameters.stopSequences.length > 0) {
      reqBody.stop = hyperparameters.stopSequences;
    }
    if (hyperparameters.seed !== undefined) {
      reqBody.seed = hyperparameters.seed;
    }

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify(reqBody),
      });

      if (!response.ok) {
        const errorJson = await response.json().catch(() => ({}));
        const errorMessage = errorJson?.error?.message || `HTTP error! status: ${response.status}`;
        throw new Error(`OpenAI API Error: ${errorMessage}`);
      }

      const resJson = await response.json();
      const outputText = resJson.choices?.[0]?.message?.content || '';

      const usage = resJson.usage || {};
      const inputTokens = usage.prompt_tokens || 0;
      const outputTokens = usage.completion_tokens || 0;
      const totalTokens = usage.total_tokens || 0;

      const latencyMs = Date.now() - startTime;

      // Estimate pricing (approximate costs per 1M tokens based on standard GPT-4o Mini pricing)
      // GPT-4o-mini: $0.150 / 1M input, $0.600 / 1M output
      // GPT-4o: $2.50 / 1M input, $10.00 / 1M output
      let pricePerMillionInput = 0.15;
      let pricePerMillionOutput = 0.60;

      if (model === 'gpt-4o') {
        pricePerMillionInput = 2.50;
        pricePerMillionOutput = 10.00;
      }

      const costEstimate =
        (inputTokens / 1_000_000) * pricePerMillionInput +
        (outputTokens / 1_000_000) * pricePerMillionOutput;

      return {
        output: outputText,
        usage: {
          inputTokens,
          outputTokens,
          totalTokens,
        },
        latencyMs,
        modelUsed: model,
        providerUsed: 'OpenAI',
        costEstimate: Number(costEstimate.toFixed(6)),
      };
    } catch (error) {
      console.error('OpenAI generate call encountered an error:', error);
      throw error;
    }
  }
}
