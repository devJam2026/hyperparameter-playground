/**
 * Calculates raw and temperature-adjusted softmax probabilities for a vector of logits.
 * Handles T -> 0 edge case gracefully by defaulting to argmax (one-hot vector).
 * 
 * Formula: P(x_i) = exp(z_i / T) / sum(exp(z_j / T))
 * 
 * To ensure numerical stability, we subtract the maximum logit before calculating exponentials.
 */
export function softmax(logits: number[], temperature = 1.0): number[] {
  if (logits.length === 0) return [];

  // If temperature is extremely close to 0, return deterministic argmax
  if (temperature < 0.01) {
    const maxVal = Math.max(...logits);
    // Find the first index matching the maximum value
    const maxIndex = logits.indexOf(maxVal);
    return logits.map((_, i) => (i === maxIndex ? 1.0 : 0.0));
  }

  // Scale logits by temperature
  const scaled = logits.map((val) => val / temperature);

  // Subtract maximum scaled logit for numerical stability (preventing overflow)
  const maxScaled = Math.max(...scaled);
  const exps = scaled.map((val) => Math.exp(val - maxScaled));
  const sumExps = exps.reduce((sum, val) => sum + val, 0);

  return exps.map((val) => val / sumExps);
}
