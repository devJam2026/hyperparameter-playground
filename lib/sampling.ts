import { softmax } from './softmax';

export interface TokenInput {
  token: string;
  logit: number;
}

export interface PipelineToken {
  token: string;
  logit: number;
  rawProbability: number;
  tempProbability: number;
  topKRank: number; // 1-indexed
  topKKept: boolean;
  cumulativeProbability: number; // Cumulative sum of temp prob after sorting
  topPKept: boolean;
  finalProbability: number; // Renormalized probability after all filters
}

export interface PipelineTrace {
  tokens: PipelineToken[];
  selectedToken: string | null;
}

/**
 * Runs the complete LLM sampling pipeline, returning a detailed trace of
 * how each token changes at every step for visual display.
 * 
 * Steps:
 * 1. Calculate raw softmax probabilities from raw logits.
 * 2. Calculate temperature-adjusted softmax probabilities.
 * 3. Sort tokens descending by probability.
 * 4. Apply Top-K filtering.
 * 5. Apply Top-P Nucleus filtering.
 * 6. Renormalize remaining probabilities to sum to 1.0.
 * 7. (Optional) Perform weighted random sampling to choose a final token.
 */
export function runSamplingPipeline(
  inputs: TokenInput[],
  temperature = 1.0,
  topK = 100,
  topP = 1.0
): PipelineTrace {
  const n = inputs.length;
  if (n === 0) return { tokens: [], selectedToken: null };

  const logits = inputs.map((t) => t.logit);

  // 1. Calculate raw softmax probabilities (T = 1.0)
  const rawProbabilities = softmax(logits, 1.0);

  // 2. Calculate temperature-adjusted probabilities
  const tempProbabilities = softmax(logits, temperature);

  // Map to structured objects
  const pipelineTokens: PipelineToken[] = inputs.map((item, index) => ({
    token: item.token,
    logit: item.logit,
    rawProbability: rawProbabilities[index],
    tempProbability: tempProbabilities[index],
    topKRank: 0,
    topKKept: false,
    cumulativeProbability: 0,
    topPKept: false,
    finalProbability: 0,
  }));

  // 3. Sort descending by temperature-adjusted probability
  pipelineTokens.sort((a, b) => b.tempProbability - a.tempProbability);

  // Assign ranks
  pipelineTokens.forEach((token, index) => {
    token.topKRank = index + 1;
  });

  // 4. Apply Top-K filtering
  pipelineTokens.forEach((token) => {
    token.topKKept = token.topKRank <= topK;
  });

  // 5. Apply Top-P (Nucleus) filtering on top of Top-K
  // We calculate cumulative sum only for tokens kept by Top-K
  let runningCumulative = 0;
  let topPBoundReached = false;

  pipelineTokens.forEach((token) => {
    if (!token.topKKept) {
      token.topPKept = false;
      token.cumulativeProbability = 0;
      return;
    }

    // Cumulative sum before adding the current token's probability
    const prevCumulative = runningCumulative;
    runningCumulative += token.tempProbability;
    token.cumulativeProbability = runningCumulative;

    // In nucleus sampling, we include the smallest set whose cumulative sum >= topP
    if (!topPBoundReached) {
      token.topPKept = true;
      // If we crossed the top-p boundary with this token, future tokens are discarded
      if (prevCumulative >= topP) {
        // Wait, if the PREVIOUS cumulative sum was already >= topP,
        // we shouldn't even keep the CURRENT token.
        // However, if the current token is required to cross the threshold, we keep it.
        token.topPKept = false;
        topPBoundReached = true;
      } else if (runningCumulative >= topP) {
        // This is the boundary token that pushed us over top-p. We keep it!
        token.topPKept = true;
        topPBoundReached = true;
      }
    } else {
      token.topPKept = false;
    }
  });

  // 6. Renormalize remaining probabilities (tokens that kept both top-K and top-P)
  const sumKeptProb = pipelineTokens
    .filter((t) => t.topKKept && t.topPKept)
    .reduce((sum, t) => sum + t.tempProbability, 0);

  if (sumKeptProb > 0) {
    pipelineTokens.forEach((token) => {
      if (token.topKKept && token.topPKept) {
        token.finalProbability = token.tempProbability / sumKeptProb;
      } else {
        token.finalProbability = 0;
      }
    });
  } else {
    // Fallback if somehow no tokens are selected (e.g. sum is 0), keep highest logit token
    pipelineTokens.forEach((token, index) => {
      if (index === 0) {
        token.topKKept = true;
        token.topPKept = true;
        token.finalProbability = 1.0;
      } else {
        token.finalProbability = 0;
      }
    });
  }

  // 7. Weighted Random Selection (Sampling)
  let selectedToken: string | null = null;
  const rand = Math.random();
  let cumulativeSelected = 0;

  for (const token of pipelineTokens) {
    if (token.topKKept && token.topPKept) {
      cumulativeSelected += token.finalProbability;
      if (rand <= cumulativeSelected) {
        selectedToken = token.token;
        break;
      }
    }
  }

  // Fallback to highest ranked token if random rolling failed due to float precision
  if (!selectedToken && pipelineTokens.length > 0) {
    const activeTokens = pipelineTokens.filter((t) => t.topKKept && t.topPKept);
    if (activeTokens.length > 0) {
      selectedToken = activeTokens[0].token;
    } else {
      selectedToken = pipelineTokens[0].token;
    }
  }

  return {
    tokens: pipelineTokens,
    selectedToken,
  };
}
