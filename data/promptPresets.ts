export interface PromptPreset {
  id: string;
  title: string;
  category: 'educational' | 'creative' | 'interview';
  prompt: string;
  systemPrompt?: string;
  recommendedModel?: string;
}

export const promptPresets: PromptPreset[] = [
  {
    id: 'explain-llm-simple',
    title: 'Explain LLMs Simply',
    category: 'educational',
    prompt: 'Explain what an LLM is in simple English. Use the analogy of a smart predictive keyboard.',
    systemPrompt: 'You are a patient and clear AI teacher who explains complex technical concepts to a 10-year-old using simple analogies.',
    recommendedModel: 'gemini-2.5-flash',
  },
  {
    id: 'robot-music-story',
    title: 'Robot Learning Music',
    category: 'creative',
    prompt: 'Write a short story about a metallic maintenance robot named Bolt who discovers a synthesizer and secretly learns to play music.',
    systemPrompt: 'You are an expressive, creative novelist who uses rich sensory descriptions and emotional depth in storytelling.',
    recommendedModel: 'gemini-2.5-flash',
  },
  {
    id: 'interview-temp-topp',
    title: 'Explain Temperature & Top-P',
    category: 'interview',
    prompt: 'Explain temperature and top-p for an AI engineering interview. Outline the formulas, the sampling pipeline steps, and key differences.',
    systemPrompt: 'You are a veteran AI Solutions Architect conducting a technical engineering interview. Give structured, precise, and highly educational answers.',
    recommendedModel: 'gemini-2.5-pro',
  },
  {
    id: 'json-mode-test',
    title: 'JSON Extraction Practice',
    category: 'educational',
    prompt: 'Analyze the following review: "I absolutely loved this product! It was super easy to set up and the colors are vibrant, though the shipping was delayed by a couple of days." Extract summary, sentiment (positive/neutral/negative), confidence score (0.0 - 1.0), and a list of key benefits.',
    systemPrompt: 'You are a strict data formatting assistant. Return raw JSON representing the extraction. Do not wrap in markdown tags.',
    recommendedModel: 'gpt-4o-mini',
  }
];
