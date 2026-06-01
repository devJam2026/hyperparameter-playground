import { Hyperparameters } from './hyperparameters';

export interface UsageMetadata {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
}

export interface GenerateResponse {
  output: string;
  usage: UsageMetadata;
  latencyMs: number;
  modelUsed: string;
  providerUsed: string;
  costEstimate?: number;
}

export interface GenerationRun {
  id: string;
  prompt: string;
  systemPrompt?: string;
  model: string;
  hyperparameters: Hyperparameters;
  response: GenerateResponse;
  isFavorite: boolean;
  name?: string;
  createdAt: string; // ISO string
}
