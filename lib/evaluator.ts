/**
 * Hyperparameter Playground — Linguistic Evaluator
 * Mathematical and statistical text processing algorithms for cost-free client-side LLM response analysis.
 */

export interface RunEvaluation {
  repetitionScore: number;  // 0 (clean) to 100 (looping/redundant)
  diversityScore: number;   // 0 (repetitive vocabulary) to 100 (rich/diverse)
  readabilityScore: number; // ARI grade level mapped index
  readabilityLabel: string; // Educational/readability category
}

export interface StructuredValidation {
  enabled: boolean;
  schemaName: string;
  expectedFields: string[];
  isValidJson: boolean;
  isSchemaCompliant: boolean;
  missingFields: string[];
  accuracy: number; // 0 to 100
}

/**
 * Normalizes text, splits into alphanumeric word tokens.
 */
function tokenizeWords(text: string): string[] {
  return text
    .toLowerCase()
    .match(/\b[a-z0-9]+(?:'[a-z0-9]+)?\b/g) || [];
}

/**
 * Computes repetition index by analyzing 2-gram and 3-gram frequencies.
 * Higher scores mean a highly redundant or looping model response.
 */
export function computeRepetitionScore(text: string): number {
  const words = tokenizeWords(text);
  if (words.length < 5) return 0;

  // Compute 2-grams
  const twoGrams: string[] = [];
  for (let i = 0; i < words.length - 1; i++) {
    twoGrams.push(`${words[i]}_${words[i + 1]}`);
  }

  // Compute 3-grams
  const threeGrams: string[] = [];
  for (let i = 0; i < words.length - 2; i++) {
    threeGrams.push(`${words[i]}_${words[i + 1]}_${words[i + 2]}`);
  }

  const uniqueTwoGrams = new Set(twoGrams);
  const uniqueThreeGrams = new Set(threeGrams);

  const twoGramRepRate = twoGrams.length > 0 ? (twoGrams.length - uniqueTwoGrams.size) / twoGrams.length : 0;
  const threeGramRepRate = threeGrams.length > 0 ? (threeGrams.length - uniqueThreeGrams.size) / threeGrams.length : 0;

  // Weighted average: 3-gram redundancy is a stronger indicator of hard loops (60% weight)
  const totalRep = (twoGramRepRate * 0.4 + threeGramRepRate * 0.6) * 100;
  
  return Math.min(100, Math.max(0, Math.round(totalRep)));
}

/**
 * Calculates vocabulary richness using the Type-Token Ratio (unique words / total words).
 * Scaled to 0-100%. Returns 100 for very short strings.
 */
export function computeDiversityScore(text: string): number {
  const words = tokenizeWords(text);
  if (words.length < 5) return 100;

  const uniqueWords = new Set(words);
  const ratio = (uniqueWords.size / words.length) * 100;

  // Standardize: type-token ratio naturally shrinks in longer texts.
  // We apply a soft log adjustment or keep it simple as TTR. 
  // Let's keep it simple but clamp realistically.
  return Math.min(100, Math.max(0, Math.round(ratio)));
}

/**
 * Computes the Automated Readability Index (ARI) to evaluate grade level.
 * ARI = 4.71 * (characters / words) + 0.5 * (words / sentences) - 21.43
 */
export function computeReadabilityScore(text: string): { score: number; label: string } {
  const words = tokenizeWords(text);
  if (words.length === 0) {
    return { score: 1, label: 'Elementary School (Very Easy)' };
  }

  // Sentences count: split on sentence terminators
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const sentenceCount = Math.max(1, sentences.length);

  // Character count (alphanumeric characters)
  const charCount = text.replace(/[^a-zA-Z0-9]/g, '').length;

  const wordCount = words.length;

  // ARI Formula
  const ariVal = 4.71 * (charCount / wordCount) + 0.5 * (wordCount / sentenceCount) - 21.43;
  const roundedAri = Math.max(1, Math.ceil(ariVal));

  let label = 'Graduate / Professional (Academic)';
  if (roundedAri <= 4) {
    label = 'Elementary School (Very Easy)';
  } else if (roundedAri <= 8) {
    label = 'Middle School (Average)';
  } else if (roundedAri <= 12) {
    label = 'High School (Moderate)';
  } else if (roundedAri <= 16) {
    label = 'College Level (Advanced)';
  }

  return {
    score: roundedAri,
    label: `${roundedAri}th Grade: ${label}`,
  };
}

/**
 * Cleans potential markdown fencing, parses JSON, and validates specific schema keys.
 */
export function validateJsonSchema(
  text: string,
  expectedFields: string[]
): {
  isValidJson: boolean;
  isSchemaCompliant: boolean;
  missingFields: string[];
  accuracy: number;
  parsedObject: unknown;
} {
  let cleaned = text.trim();

  // Strip markdown ```json code block wrapper if present
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\n/, '');
    cleaned = cleaned.replace(/\n```$/, '');
    cleaned = cleaned.trim();
  }

  try {
    const parsed = JSON.parse(cleaned);
    
    if (expectedFields.length === 0) {
      return {
        isValidJson: true,
        isSchemaCompliant: true,
        missingFields: [],
        accuracy: 100,
        parsedObject: parsed,
      };
    }

    const missingFields: string[] = [];
    
    // Inspect key presence (supports objects and nested objects to one level)
    expectedFields.forEach((field) => {
      if (parsed && typeof parsed === 'object') {
        const value = parsed[field];
        if (value === undefined || value === null || value === '') {
          missingFields.push(field);
        }
      } else {
        missingFields.push(field);
      }
    });

    const accuracy = Math.round(
      ((expectedFields.length - missingFields.length) / expectedFields.length) * 100
    );

    return {
      isValidJson: true,
      isSchemaCompliant: missingFields.length === 0,
      missingFields,
      accuracy,
      parsedObject: parsed,
    };
  } catch {
    return {
      isValidJson: false,
      isSchemaCompliant: false,
      missingFields: expectedFields,
      accuracy: 0,
      parsedObject: null,
    };
  }
}
