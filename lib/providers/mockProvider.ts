import { ModelProvider, GenerateInput, GenerateOutput } from './providerTypes';

export class MockProvider implements ModelProvider {
  id = 'mock';
  name = 'Mock Local Simulator';

  async generate(input: GenerateInput): Promise<GenerateOutput> {
    const startTime = Date.now();
    const { prompt, systemPrompt, model, hyperparameters } = input;
    const { temperature = 0.7, maxTokens = 250, topP = 1.0 } = hyperparameters;

    // Simulate standard network latency
    const baseLatency = 400 + Math.random() * 400; // 400ms - 800ms
    const tokenLatency = (maxTokens * 0.4) * (0.8 + Math.random() * 0.4); // Latency based on length
    const latencyMs = Math.round(baseLatency + tokenLatency);
    await new Promise((resolve) => setTimeout(resolve, latencyMs));

    // Formulate a dynamic, mock completion based on prompt contents
    let responseText = '';
    const cleanPrompt = prompt.toLowerCase();

    if (cleanPrompt.includes('explain what an llm is') || cleanPrompt.includes('explain llm')) {
      responseText = `An LLM, or Large Language Model, is a type of artificial intelligence trained on massive amounts of text data. It uses neural network architectures—specifically the Transformer architecture—to predict the next most likely token (word or character) in a sequence. By adjusting generation parameters like temperature (which is currently set to ${temperature}), you can control how creative or focused this next-token prediction process becomes. At low temperatures, the model acts as a factual calculator; at high temperatures, it acts as a creative, albeit sometimes unpredictable, writer.`;
    } else if (cleanPrompt.includes('robot learning music') || cleanPrompt.includes('story')) {
      responseText = `In the quiet district of Silicon Valley, a small metallic maintenance bot named Bolt discovered an ancient, dusty synthesizer. While programmed only to tighten bolts, Bolt began pressing the keys. At first, the notes were mechanical and repetitive (similar to a low frequency penalty setting). But as Bolt adjusted its internal parameters (akin to a temperature of ${temperature}), it started synthesizing beautiful, unstructured jazz melodies. The other robots gathered around, their cooling fans hummed in harmony, realizing that creativity was not a biological monopoly, but an emergent property of exploration.`;
    } else if (cleanPrompt.includes('temperature') || cleanPrompt.includes('top-p') || cleanPrompt.includes('interview')) {
      responseText = `For an AI engineering interview, you must remember the token sampling pipeline:
1. Logits represent raw model scores before normalization.
2. Softmax scales these logits into probabilities.
3. Temperature (currently ${temperature}) divides logits before Softmax. division by low temperature (< 0.2) sharpens the distribution, leading to deterministic outputs. Division by high temperature (> 1.2) flattens the distribution, increasing entropy.
4. Top-k filters out all but the top K tokens.
5. Top-p (currently ${topP}) filters the smallest vocabulary set whose cumulative sum reaches the threshold.
6. Weighted sampling selects the final token.
This is a standard question to test mathematical and practical LLM understanding!`;
    } else {
      responseText = `This is a simulated LLM completion generated locally. You entered the prompt: "${prompt}". 
Your current generation configuration is:
- Model: ${model}
- Temperature: ${temperature}
- Top-P: ${topP}
- Max Tokens: ${maxTokens}

When temperature increases, the model's logits become flatter, allowing lower-probability words to be selected. When top-p decreases, the vocabulary is pruned to only the most confident options. Adjust these sliders to visually see how the probability distribution adapts in our Softmax and Sampling labs!`;
    }

    // Apply temperature entropy simulations (mock typos, chaos, or repetitive loops if temperature is high or low)
    if (temperature > 1.4) {
      // Simulate extreme temperature hallucinations/entropy
      responseText = responseText.replace(/e/g, '3').replace(/a/g, '@').replace(/\b\w+\b/g, (word) => {
        return Math.random() > 0.85 ? `${word}-HALUCINATION!` : word;
      });
      responseText += ` [Warning: Temperature is very high (${temperature}). Output shows high entropy, simulated tokens are scattering!]`;
    } else if (temperature < 0.15) {
      // Simulate highly repetitive, dry robotic output
      responseText = `Deterministic output (T = ${temperature}). ` + responseText.slice(0, 150) + "... repeating: the model is highly focused. the model is highly focused. the model is highly focused.";
    }

    // Truncate based on maxTokens limit (approx 4 chars per token)
    const maxChars = maxTokens * 4;
    if (responseText.length > maxChars) {
      responseText = responseText.substring(0, maxChars) + '... [Truncated by max_tokens]';
    }

    // Calculate mock token counts
    const inputTokens = Math.round(prompt.length / 4) + (systemPrompt ? Math.round(systemPrompt.length / 4) : 0) + 10;
    const outputTokens = Math.round(responseText.length / 4);

    return {
      output: responseText,
      usage: {
        inputTokens,
        outputTokens,
        totalTokens: inputTokens + outputTokens,
      },
      latencyMs,
      modelUsed: model,
      providerUsed: 'Mock Simulator',
      costEstimate: 0, // Mock is free
    };
  }
}
