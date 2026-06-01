import { Hyperparameters } from './hyperparameters';

export interface UsageMetadata {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
}

export interface RunEvaluation {
  repetitionScore: number;
  diversityScore: number;
  readabilityScore: number;
  readabilityLabel: string;
}

export interface StructuredValidation {
  enabled: boolean;
  schemaName: string;
  expectedFields: string[];
  isValidJson: boolean;
  isSchemaCompliant: boolean;
  missingFields: string[];
  accuracy: number;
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
  evaluation?: RunEvaluation;
  structured?: StructuredValidation;
}
