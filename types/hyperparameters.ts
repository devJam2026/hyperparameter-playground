export interface Hyperparameters {
  temperature: number;      // Range: [0.0, 2.0]
  topP: number;             // Range: [0.0, 1.0]
  topK?: number;            // Range: [1, 100] (Optional)
  maxTokens: number;        // Range: [50, 1000]
  frequencyPenalty?: number;// Range: [-2.0, 2.0] (Optional)
  presencePenalty?: number; // Range: [-2.0, 2.0] (Optional)
  stopSequences?: string[]; // Stop triggers (Optional)
  seed?: number;            // Random seed for determinism (Optional)
}
