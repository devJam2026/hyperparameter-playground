export interface JsonSchemaTemplate {
  id: string;
  name: string;
  fields: string[];
  templatePrompt: string;
  explanation: string;
}

export const jsonSchemas: JsonSchemaTemplate[] = [
  {
    id: 'feedback',
    name: 'Product Feedback Extraction',
    fields: ['sentiment', 'rating', 'ratingExplanation', 'summary', 'pros', 'cons'],
    explanation: 'Extract sentiment, rating, pros/cons, and summary from customer reviews.',
    templatePrompt: `Your response MUST be a valid JSON object containing exactly these fields:
{
  "sentiment": "positive" | "negative" | "neutral",
  "rating": number (1 to 5),
  "ratingExplanation": "brief description of why they gave this rating",
  "summary": "a single sentence summarizing the core feedback",
  "pros": ["array of specific feature compliments"],
  "cons": ["array of specific feature complaints"]
}`
  },
  {
    id: 'profile',
    name: 'User Profile Extractor',
    fields: ['fullName', 'contactEmail', 'age', 'primarySkills', 'company'],
    explanation: 'Extract user resume info: full name, email, age, primary skills, and company name.',
    templatePrompt: `Your response MUST be a valid JSON object containing exactly these fields:
{
  "fullName": "string representing full name",
  "contactEmail": "valid email address string",
  "age": number representing age,
  "primarySkills": ["array of top 3 technical skills"],
  "company": "string representing current or past company name"
}`
  },
  {
    id: 'entities',
    name: 'Named Entity Classifier',
    fields: ['people', 'datesAndEvents', 'organizations', 'monetaryValues'],
    explanation: 'Classify text entities: names of people, dates, organizations, and monetary figures.',
    templatePrompt: `Your response MUST be a valid JSON object containing exactly these fields:
{
  "people": ["array of distinct people names mentioned"],
  "datesAndEvents": ["array of specific dates or historically referenced events"],
  "organizations": ["array of distinct company or institution names"],
  "monetaryValues": ["array of money expressions, budgets, or currency references"]
}`
  }
];
