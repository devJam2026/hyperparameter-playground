import { ModelProvider, GenerateInput, GenerateOutput } from './providerTypes';

export class GeminiProvider implements ModelProvider {
  id = 'gemini';
  name = 'Google Gemini';

  async generate(input: GenerateInput): Promise<GenerateOutput> {
    const startTime = Date.now();
    const { prompt, systemPrompt, model, hyperparameters, clientApiKey } = input;
    
    // Choose API key: check client override, then fall back to server environment variable
    const apiKey = clientApiKey || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      throw new Error('Gemini API key is not configured. Please supply a key in the settings panel or set GEMINI_API_KEY in your environment.');
    }

    // Map user friendly names to official model identifiers
    let officialModel = model;
    if (model === 'gemini-2.5-flash') {
      officialModel = 'gemini-2.5-flash';
    } else if (model === 'gemini-2.5-pro') {
      officialModel = 'gemini-2.5-pro';
    } else if (model === 'gemini-1.5-flash') {
      officialModel = 'gemini-1.5-flash';
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${officialModel}:generateContent?key=${apiKey}`;

    const reqBody: {
      contents: { role: string; parts: { text: string }[] }[];
      generationConfig: {
        temperature: number;
        topP: number;
        maxOutputTokens: number;
        topK?: number;
        frequencyPenalty?: number;
        presencePenalty?: number;
        stopSequences?: string[];
      };
      systemInstruction?: {
        parts: { text: string }[];
      };
    } = {
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: hyperparameters.temperature,
        topP: hyperparameters.topP,
        maxOutputTokens: hyperparameters.maxTokens,
      }
    };

    // Include system instructions if provided
    if (systemPrompt && systemPrompt.trim() !== '') {
      reqBody.systemInstruction = {
        parts: [{ text: systemPrompt }]
      };
    }

    // Pass optional advanced parameters
    if (hyperparameters.topK !== undefined) {
      reqBody.generationConfig.topK = hyperparameters.topK;
    }
    if (hyperparameters.frequencyPenalty !== undefined) {
      reqBody.generationConfig.frequencyPenalty = hyperparameters.frequencyPenalty;
    }
    if (hyperparameters.presencePenalty !== undefined) {
      reqBody.generationConfig.presencePenalty = hyperparameters.presencePenalty;
    }
    if (hyperparameters.stopSequences && hyperparameters.stopSequences.length > 0) {
      reqBody.generationConfig.stopSequences = hyperparameters.stopSequences;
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
        const errorJson = await response.json().catch(() => ({}));
        const errorMessage = errorJson?.error?.message || `HTTP error! status: ${response.status}`;
        throw new Error(`Gemini API Error: ${errorMessage}`);
      }

      const resJson = await response.json();
      
      const candidate = resJson.candidates?.[0];
      const outputText = candidate?.content?.parts?.[0]?.text || '';
      
      // Parse token counts from API response metadata
      const usageMetadata = resJson.usageMetadata || {};
      const inputTokens = usageMetadata.promptTokenCount || 0;
      const outputTokens = usageMetadata.candidatesTokenCount || 0;
      const totalTokens = usageMetadata.totalTokenCount || 0;

      const latencyMs = Date.now() - startTime;

      // Estimate pricing (approximate costs per 1M tokens based on standard Gemini 2.5 Flash pricing)
      // Flash: $0.075 / 1M input, $0.30 / 1M output
      // Pro: $1.25 / 1M input, $5.00 / 1M output
      let pricePerMillionInput = 0.075;
      let pricePerMillionOutput = 0.30;

      if (officialModel.includes('pro')) {
        pricePerMillionInput = 1.25;
        pricePerMillionOutput = 5.00;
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
        providerUsed: 'Google Gemini',
        costEstimate: Number(costEstimate.toFixed(6)),
      };
    } catch (error) {
      console.error('Gemini generate call encountered an error:', error);
      throw error;
    }
  }
}
