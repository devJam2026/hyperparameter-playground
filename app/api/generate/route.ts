import { NextResponse } from 'next/server';
import { generateCompletion } from '../../../lib/providers/providerManager';
import { Hyperparameters } from '../../../types/hyperparameters';
import { GenerateInput } from '../../../lib/providers/providerTypes';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      prompt,
      systemPrompt,
      model,
      temperature = 0.7,
      topP = 1.0,
      topK,
      maxTokens = 250,
      frequencyPenalty,
      presencePenalty,
      stopSequences,
      seed,
      clientApiKey, // Optional user-supplied key override
    } = body;

    // Validate prompt presence
    if (!prompt || typeof prompt !== 'string' || prompt.trim() === '') {
      return NextResponse.json(
        { error: 'Prompt is required and must be a non-empty string.' },
        { status: 400 }
      );
    }

    if (!model || typeof model !== 'string') {
      return NextResponse.json(
        { error: 'Model selection is required.' },
        { status: 400 }
      );
    }

    // Assemble hyperparameters structure
    const hyperparameters: Hyperparameters = {
      temperature: Number(temperature),
      topP: Number(topP),
      maxTokens: Number(maxTokens),
    };

    if (topK !== undefined && topK !== '') {
      hyperparameters.topK = Number(topK);
    }
    if (frequencyPenalty !== undefined && frequencyPenalty !== '') {
      hyperparameters.frequencyPenalty = Number(frequencyPenalty);
    }
    if (presencePenalty !== undefined && presencePenalty !== '') {
      hyperparameters.presencePenalty = Number(presencePenalty);
    }
    if (stopSequences && Array.isArray(stopSequences) && stopSequences.length > 0) {
      hyperparameters.stopSequences = stopSequences.filter(Boolean);
    }
    if (seed !== undefined && seed !== '') {
      hyperparameters.seed = Number(seed);
    }

    // Assemble unified input
    const generateInput: GenerateInput = {
      prompt,
      systemPrompt,
      model,
      hyperparameters,
      clientApiKey,
    };

    // Trigger completions generation
    const response = await generateCompletion(generateInput);

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error inside /api/generate route:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'An unexpected error occurred during generation.' },
      { status: 500 }
    );
  }
}
