import { Hyperparameters } from '../../types/hyperparameters';

export interface GenerateInput {
  prompt: string;
  systemPrompt?: string;
  model: string;
  hyperparameters: Hyperparameters;
  clientApiKey?: string; // Optional client-side API key override
}

export interface UsageMetadata {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
}

export interface GenerateOutput {
  output: string;
  usage: UsageMetadata;
  latencyMs: number;
  modelUsed: string;
  providerUsed: string;
  costEstimate?: number;
}

export interface ModelProvider {
  id: string;
  name: string;
  generate(input: GenerateInput): Promise<GenerateOutput>;
}
