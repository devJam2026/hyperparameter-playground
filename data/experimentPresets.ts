import { Hyperparameters } from '../types/hyperparameters';

export interface ExperimentPreset {
  id: string;
  name: string;
  description: string;
  hyperparameters: Hyperparameters;
  recommendedProvider: string;
}

export const experimentPresets: ExperimentPreset[] = [
  {
    id: 'deterministic',
    name: 'Deterministic Mode',
    description: 'Ice cold temperature. Factual, highly reproducible, perfect for math, code, or strict structural parsing.',
    hyperparameters: {
      temperature: 0.1,
      topP: 0.95,
      maxTokens: 250,
      frequencyPenalty: 0.0,
      presencePenalty: 0.0,
    },
    recommendedProvider: 'gpt-4o-mini',
  },
  {
    id: 'balanced',
    name: 'Balanced Assistant',
    description: 'Standard configuration. Conversational, helpful, and natural with a balanced degree of vocabulary breadth.',
    hyperparameters: {
      temperature: 0.7,
      topP: 1.0,
      maxTokens: 300,
      frequencyPenalty: 0.0,
      presencePenalty: 0.0,
    },
    recommendedProvider: 'gemini-2.5-flash',
  },
  {
    id: 'creative',
    name: 'Creative Writer',
    description: 'Warm temperature and slight top-p boundary limit. Promotes rich word choice and storytelling elements.',
    hyperparameters: {
      temperature: 1.1,
      topP: 0.95,
      maxTokens: 500,
      frequencyPenalty: 0.1,
      presencePenalty: 0.1,
    },
    recommendedProvider: 'gemini-2.5-flash',
  },
  {
    id: 'factual-qa',
    name: 'Factual QA',
    description: 'Prunes low-confidence words via Top-P before selection, keeping facts anchored and preventing drift.',
    hyperparameters: {
      temperature: 0.2,
      topP: 0.8,
      maxTokens: 200,
      frequencyPenalty: 0.0,
      presencePenalty: 0.0,
    },
    recommendedProvider: 'gemini-2.5-pro',
  },
  {
    id: 'brainstorming',
    name: 'Brainstorming Mode',
    description: 'Hot temperature and maximum token span. Ideal for generating varied, wild, and exploratory ideas.',
    hyperparameters: {
      temperature: 1.3,
      topP: 1.0,
      maxTokens: 600,
      frequencyPenalty: 0.0,
      presencePenalty: 0.0,
    },
    recommendedProvider: 'gemini-2.5-flash',
  },
  {
    id: 'anti-repetition',
    name: 'Anti-Repetition Mode',
    description: 'Utilizes frequency tax to penalize repeated words. Drives vocabulary variance and halts text loops.',
    hyperparameters: {
      temperature: 0.75,
      topP: 1.0,
      maxTokens: 350,
      frequencyPenalty: 0.8,
      presencePenalty: 0.0,
    },
    recommendedProvider: 'gpt-4o-mini',
  },
  {
    id: 'short-answer',
    name: 'Short Answer Mode',
    description: 'Low max-tokens cutoff. Forces highly concise, prompt, and direct completions.',
    hyperparameters: {
      temperature: 0.5,
      topP: 1.0,
      maxTokens: 80,
      frequencyPenalty: 0.0,
      presencePenalty: 0.0,
    },
    recommendedProvider: 'gemini-2.5-flash',
  },
  {
    id: 'long-explanation',
    name: 'Long Explanation Mode',
    description: 'Expanded tokens count. Best for in-depth, structured articles, documentation, or study guides.',
    hyperparameters: {
      temperature: 0.7,
      topP: 1.0,
      maxTokens: 800,
      frequencyPenalty: 0.0,
      presencePenalty: 0.0,
    },
    recommendedProvider: 'gemini-2.5-pro',
  }
];
