import { GenerationRun } from '../types/generation';

const STORAGE_KEY = 'hyperparameter_playground_runs';

/**
 * Retrieves all saved runs from browser localStorage, sorted by creation date descending.
 */
export function getRuns(): GenerationRun[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    
    const runs: GenerationRun[] = JSON.parse(raw);
    // Sort descending by creation date
    return runs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.error('Failed to parse runs from localStorage', error);
    return [];
  }
}

/**
 * Saves a new run or updates an existing run in localStorage.
 */
export function saveRun(run: GenerationRun): void {
  if (typeof window === 'undefined') return;

  try {
    const runs = getRuns();
    const existingIndex = runs.findIndex((r) => r.id === run.id);

    if (existingIndex > -1) {
      runs[existingIndex] = run;
    } else {
      runs.push(run);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(runs));
  } catch (error) {
    console.error('Failed to save run to localStorage', error);
  }
}

/**
 * Deletes a run by its ID.
 */
export function deleteRun(id: string): void {
  if (typeof window === 'undefined') return;

  try {
    const runs = getRuns();
    const filtered = runs.filter((r) => r.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to delete run from localStorage', error);
  }
}

/**
 * Clears all runs from localStorage.
 */
export function clearAllRuns(): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear runs from localStorage', error);
  }
}

/**
 * Toggles the favorite status of a run.
 */
export function toggleFavoriteRun(id: string): void {
  if (typeof window === 'undefined') return;

  try {
    const runs = getRuns();
    const run = runs.find((r) => r.id === id);
    if (run) {
      run.isFavorite = !run.isFavorite;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(runs));
    }
  } catch (error) {
    console.error('Failed to toggle favorite status in localStorage', error);
  }
}

/**
 * Renames a specific generation run.
 */
export function renameRun(id: string, newName: string): void {
  if (typeof window === 'undefined') return;

  try {
    const runs = getRuns();
    const run = runs.find((r) => r.id === id);
    if (run) {
      run.name = newName;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(runs));
    }
  } catch (error) {
    console.error('Failed to rename run in localStorage', error);
  }
}

/**
 * Searches and filters runs in localStorage based on a search query, selected model, and temperature ranges.
 */
export function queryRuns(filters: {
  search?: string;
  model?: string;
  minTemp?: number;
  maxTemp?: number;
  onlyFavorites?: boolean;
}): GenerationRun[] {
  let runs = getRuns();

  if (filters.onlyFavorites) {
    runs = runs.filter((r) => r.isFavorite);
  }

  if (filters.model) {
    runs = runs.filter((r) => r.model === filters.model);
  }

  if (filters.minTemp !== undefined) {
    runs = runs.filter((r) => r.hyperparameters.temperature >= filters.minTemp!);
  }

  if (filters.maxTemp !== undefined) {
    runs = runs.filter((r) => r.hyperparameters.temperature <= filters.maxTemp!);
  }

  if (filters.search) {
    const query = filters.search.toLowerCase().trim();
    runs = runs.filter(
      (r) =>
        r.prompt.toLowerCase().includes(query) ||
        r.response.output.toLowerCase().includes(query) ||
        (r.name && r.name.toLowerCase().includes(query)) ||
        (r.systemPrompt && r.systemPrompt.toLowerCase().includes(query))
    );
  }

  return runs;
}
