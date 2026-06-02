'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Play, History, Sparkles, Loader, Trash2, Search, AlertCircle, Download } from 'lucide-react';
import PromptInput from '../components/prompt/PromptInput';
import HyperparameterPanel from '../components/controls/HyperparameterPanel';
import OutputCard from '../components/output/OutputCard';
import { Hyperparameters } from '../types/hyperparameters';
import { GenerationRun } from '../types/generation';
import { getRuns, saveRun, deleteRun, clearAllRuns, toggleFavoriteRun, renameRun, queryRuns } from '../lib/storage';
import { exportRunsToCSV } from '../lib/exporters';
import { computeRepetitionScore, computeDiversityScore, computeReadabilityScore, validateJsonSchema } from '../lib/evaluator';
import { jsonSchemas } from '../data/jsonSchemas';

export default function PlaygroundPage() {
  // Input parameters states
  const [prompt, setPrompt] = useState('Explain what an LLM is in simple English. Use the analogy of a smart predictive keyboard.');
  const [systemPrompt, setSystemPrompt] = useState('You are a patient and clear AI teacher who explains complex technical concepts using simple analogies.');
  const [selectedModel, setSelectedModel] = useState('gpt-4.1-mini');
  const [selectedPreset, setSelectedPreset] = useState('balanced');
  const [hyperparameters, setHyperparameters] = useState<Hyperparameters>({
    temperature: 0.7,
    topP: 1.0,
    maxTokens: 250,
  });

  // Generation status states
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeRun, setActiveRun] = useState<GenerationRun | null>(null);
  
  // History query states
  const [historyRuns, setHistoryRuns] = useState<GenerationRun[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModel, setFilterModel] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [uniqueModels, setUniqueModels] = useState<string[]>([]);

  // Structured Output state options (JSON Mode)
  const [jsonModeEnabled, setJsonModeEnabled] = useState(false);
  const [selectedSchema, setSelectedSchema] = useState('feedback');
  const [customFields, setCustomFields] = useState('name, price, sentiment');

  const refreshHistory = useCallback(() => {
    const list = queryRuns({
      search: searchQuery,
      model: filterModel || undefined,
      onlyFavorites,
    });
    setHistoryRuns(list);
    setUniqueModels(Array.from(new Set(getRuns().map((r) => r.model))));
  }, [searchQuery, filterModel, onlyFavorites]);

  // Sync with localStorage on mount and when filters change
  useEffect(() => {
    setTimeout(() => {
      refreshHistory();
    }, 0);
  }, [refreshHistory]);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setIsLoading(true);
    setErrorMsg(null);

    // Retrieve client api key from localStorage if saved
    let clientApiKey = '';
    if (typeof window !== 'undefined') {
      if (selectedModel.startsWith('gemini-')) {
        clientApiKey = localStorage.getItem('gemini_api_key') || '';
      } else if (selectedModel.startsWith('gpt-')) {
        clientApiKey = localStorage.getItem('openai_api_key') || '';
      }
    }

    // Assemble structured schema prompts if jsonMode is on
    let finalPrompt = prompt;
    let expectedFields: string[] = [];

    if (jsonModeEnabled) {
      if (selectedSchema === 'custom') {
        expectedFields = customFields.split(',').map((f) => f.trim()).filter(Boolean);
        const customTemplate = `Your response MUST be a valid JSON object containing exactly these fields:\n{\n${expectedFields.map((f) => `  "${f}": "extracted value"`).join(',\n')}\n}`;
        finalPrompt = `${prompt}\n\n${customTemplate}\n\nResponse MUST be valid, unadorned JSON only.`;
      } else {
        const schema = jsonSchemas.find((s) => s.id === selectedSchema);
        if (schema) {
          expectedFields = schema.fields;
          finalPrompt = `${prompt}\n\n${schema.templatePrompt}\n\nResponse MUST be valid, unadorned JSON only.`;
        }
      }
    }

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: finalPrompt,
          systemPrompt,
          model: selectedModel,
          clientApiKey,
          ...hyperparameters,
        }),
      });

      const resJson = await response.json();

      if (!response.ok) {
        throw new Error(resJson.error || `HTTP error! status: ${response.status}`);
      }

      // Mathematical evaluation metrics (Phase 5)
      const rep = computeRepetitionScore(resJson.output);
      const div = computeDiversityScore(resJson.output);
      const read = computeReadabilityScore(resJson.output);
      
      const evalResults = {
        repetitionScore: rep,
        diversityScore: div,
        readabilityScore: read.score,
        readabilityLabel: read.label,
      };

      // JSON validation checks (Phase 6)
      let structuredResults = undefined;
      if (jsonModeEnabled) {
        const validation = validateJsonSchema(resJson.output, expectedFields);
        structuredResults = {
          enabled: true,
          schemaName: selectedSchema === 'custom' ? 'Custom Schema' : jsonSchemas.find(s => s.id === selectedSchema)?.name || 'JSON Schema',
          expectedFields,
          isValidJson: validation.isValidJson,
          isSchemaCompliant: validation.isSchemaCompliant,
          missingFields: validation.missingFields,
          accuracy: validation.accuracy,
        };
      }

      // Assemble run record
      const run: GenerationRun = {
        id: `run_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        prompt,
        systemPrompt: systemPrompt || undefined,
        model: selectedModel,
        hyperparameters: { ...hyperparameters },
        response: resJson,
        isFavorite: false,
        name: `Experiment ${selectedPreset !== 'custom' ? selectedPreset : 'Custom'} Run`,
        createdAt: new Date().toISOString(),
        evaluation: evalResults,
        structured: structuredResults,
      };

      // Save locally
      saveRun(run);
      setActiveRun(run);
      refreshHistory();
    } catch (err) {
      console.error(err);
      setErrorMsg(err instanceof Error ? err.message : 'An unexpected execution error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadRun = (run: GenerationRun) => {
    setPrompt(run.prompt);
    setSystemPrompt(run.systemPrompt || '');
    setSelectedModel(run.model);
    setHyperparameters({ ...run.hyperparameters });
    setSelectedPreset('custom');
    setActiveRun(run);

    // Restore structured output configuration
    if (run.structured) {
      setJsonModeEnabled(true);
      if (run.structured.schemaName.includes('Product') || run.structured.schemaName.includes('Feedback')) {
        setSelectedSchema('feedback');
      } else if (run.structured.schemaName.includes('User') || run.structured.schemaName.includes('Profile')) {
        setSelectedSchema('profile');
      } else if (run.structured.schemaName.includes('Named') || run.structured.schemaName.includes('Classifier') || run.structured.schemaName.includes('Entity')) {
        setSelectedSchema('entities');
      } else {
        setSelectedSchema('custom');
        setCustomFields(run.structured.expectedFields.join(', '));
      }
    } else {
      setJsonModeEnabled(false);
    }
  };

  const handleDelete = (id: string) => {
    deleteRun(id);
    if (activeRun?.id === id) {
      setActiveRun(null);
    }
    refreshHistory();
  };

  const handleToggleFavorite = (id: string) => {
    toggleFavoriteRun(id);
    if (activeRun?.id === id) {
      setActiveRun({
        ...activeRun,
        isFavorite: !activeRun.isFavorite,
      });
    }
    refreshHistory();
  };

  const handleRename = (id: string, newName: string) => {
    renameRun(id, newName);
    if (activeRun?.id === id) {
      setActiveRun({
        ...activeRun,
        name: newName,
      });
    }
    refreshHistory();
  };

  const handleAddToCompare = (run: GenerationRun) => {
    if (typeof window !== 'undefined') {
      try {
        const compareRaw = localStorage.getItem('hyperparameter_playground_compare') || '[]';
        const compareRuns: GenerationRun[] = JSON.parse(compareRaw);
        if (compareRuns.some((r) => r.id === run.id)) return; // already added
        if (compareRuns.length >= 3) {
          alert('You can compare a maximum of 3 runs side-by-side.');
          return;
        }
        compareRuns.push(run);
        localStorage.setItem('hyperparameter_playground_compare', JSON.stringify(compareRuns));
        alert(`Successfully added "${run.name || 'Experiment Run'}" to comparison list.`);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleClearAllHistory = () => {
    if (confirm('Are you sure you want to wipe out all local history runs? This cannot be undone.')) {
      clearAllRuns();
      setActiveRun(null);
      refreshHistory();
    }
  };



  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Dynamic Introduction Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-transparent p-6 rounded-2xl border border-white/5 shadow-md">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-white flex items-center space-x-2 tracking-tight">
            <Sparkles className="h-5 w-5 text-indigo-400" />
            <span>Interactive GenAI Parameter Lab</span>
          </h2>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            Experiment with LLM settings (temperature, top-p, penalties) and analyze output variations. Load a prompt preset, tune sliders, and check performance stats in real-time.
          </p>
        </div>

        <button
          onClick={handleGenerate}
          disabled={isLoading || !prompt.trim()}
          className="flex items-center space-x-2 px-6 py-3 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-600/25 hover:shadow-indigo-600/35 cursor-pointer w-full md:w-auto justify-center"
        >
          {isLoading ? (
            <>
              <Loader className="h-4 w-4 animate-spin text-white" />
              <span>Generating Text...</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 text-white fill-current" />
              <span>Run Generation</span>
            </>
          )}
        </button>
      </div>

      {/* Top Section: Tuning & Output Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Prompt Input & Output Card Display */}
        <div className="col-span-1 lg:col-span-8 space-y-6 flex flex-col">
          <PromptInput
            prompt={prompt}
            setPrompt={setPrompt}
            systemPrompt={systemPrompt}
            setSystemPrompt={setSystemPrompt}
            selectedModel={selectedModel}
            setSelectedModel={setSelectedModel}
            jsonModeEnabled={jsonModeEnabled}
            setJsonModeEnabled={setJsonModeEnabled}
            selectedSchema={selectedSchema}
            setSelectedSchema={setSelectedSchema}
            customFields={customFields}
            setCustomFields={setCustomFields}
          />

          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-2">
              <span>🖥️ Active Generation Result</span>
            </h3>

            {errorMsg && (
              <div className="p-4 rounded-xl bg-red-950/40 border border-red-900/35 text-red-300 flex items-start space-x-3 text-left">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-xs font-bold">Execution Call Failed</p>
                  <p className="text-[11px] text-red-400/90 leading-relaxed">{errorMsg}</p>
                </div>
              </div>
            )}

            {isLoading ? (
              <div className="glass-panel p-12 bg-[#0c1527]/30 border border-white/5 flex flex-col items-center justify-center space-y-4 shadow-inner min-h-[300px]">
                <div className="h-10 w-10 rounded-full border-t-2 border-indigo-500 animate-spin"></div>
                <p className="text-xs font-bold text-slate-400">Requesting provider completions...</p>
                <p className="text-[10px] text-slate-500">Estimating latency and usage metrics.</p>
              </div>
            ) : activeRun ? (
              <OutputCard
                run={activeRun}
                onDelete={handleDelete}
                onToggleFavorite={handleToggleFavorite}
                onAddToCompare={handleAddToCompare}
                onRename={handleRename}
              />
            ) : (
              <div className="glass-panel p-12 bg-[#0c1527]/20 border border-white/2 flex flex-col items-center justify-center space-y-3 shadow-inner min-h-[300px] border-dashed">
                <div className="p-3 bg-slate-900 rounded-full text-slate-600">
                  <Play className="h-6 w-6" />
                </div>
                <p className="text-xs font-bold text-slate-400">Playground Sandbox Empty</p>
                <p className="text-[10px] text-slate-500 max-w-xs text-center leading-relaxed">
                  Click **&quot;Run Generation&quot;** on the header panel to execute completions using your parameters.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Parameters Tuning Sliders */}
        <div className="col-span-1 lg:col-span-4 flex flex-col">
          <HyperparameterPanel
            hyperparameters={hyperparameters}
            setHyperparameters={setHyperparameters}
            selectedPreset={selectedPreset}
            setSelectedPreset={setSelectedPreset}
          />
        </div>
      </div>

      {/* Bottom Section: Wider, Full-Width Browser Run History Panel */}
      <div className="space-y-4 pt-6 border-t border-white/5 text-left">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-2">
            <History className="h-4 w-4 text-indigo-400/80" />
            <span>Browser Run History</span>
          </h3>

          {historyRuns.length > 0 && (
            <div className="flex items-center space-x-2.5">
              <button
                onClick={() => exportRunsToCSV(historyRuns)}
                className="text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center space-x-1 cursor-pointer"
                title="Export complete history runs to CSV spreadsheet"
              >
                <Download className="h-3 w-3" />
                <span>Export CSV</span>
              </button>
              <span className="text-slate-805 text-[10px] font-semibold text-slate-700">•</span>
              <button
                onClick={handleClearAllHistory}
                className="text-[10px] font-bold text-red-400 hover:text-red-300 transition-colors flex items-center space-x-1 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                <span>Clear All</span>
              </button>
            </div>
          )}
        </div>

        <div className="glass-panel p-5 bg-[#070f1e]/85 border border-white/5 space-y-4 shadow-xl">
          {/* Filters Bar: Search on left, Model dropdown + Favorites on right */}
          <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
            {/* Search Input */}
            <div className="flex-1 flex items-center space-x-2 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 focus-within:border-indigo-500/80 transition-colors">
              <Search className="h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search history content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-700"
              />
            </div>

            {/* Model and Favorites selection filters */}
            <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
              <select
                value={filterModel}
                onChange={(e) => setFilterModel(e.target.value)}
                className="bg-slate-955 border border-slate-850 bg-slate-950 border-slate-800 text-slate-300 rounded-lg px-2.5 py-1.5 focus:border-indigo-500 outline-none cursor-pointer text-xs"
              >
                <option value="">All Models</option>
                {uniqueModels.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <button
                onClick={() => setOnlyFavorites(!onlyFavorites)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-bold transition-all cursor-pointer text-center ${
                  onlyFavorites
                    ? 'bg-yellow-600/10 text-yellow-400 border-yellow-500/20'
                    : 'bg-slate-950 text-slate-400 border-slate-800 hover:bg-slate-900'
                }`}
              >
                ★ Favorites Only
              </button>
            </div>
          </div>

          {/* List entries (Wider layout) */}
          <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
            {historyRuns.length > 0 ? (
              historyRuns.map((run) => (
                <div
                  key={run.id}
                  onClick={() => handleLoadRun(run)}
                  className="p-3.5 rounded-xl bg-slate-950/45 border border-slate-900 hover:border-indigo-500/30 transition-all cursor-pointer flex justify-between items-start group shadow-sm text-left hover:shadow-indigo-500/5 hover:bg-slate-900/10"
                >
                  <div className="space-y-1.5 pr-4 flex-1 overflow-hidden">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-xs font-bold text-slate-200 truncate leading-snug">
                        {run.name || 'Experiment Run'}
                      </h4>
                      {run.isFavorite && <span className="text-[10px] text-yellow-500 font-sans">★</span>}
                      <span className="text-[9px] text-slate-500 font-semibold font-mono">
                        {new Date(run.createdAt).toLocaleString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-455 text-slate-400 line-clamp-1 leading-normal italic">
                      &ldquo;{run.prompt}&rdquo;
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] font-bold text-slate-500 font-mono">
                      <span className="text-indigo-400/90 font-semibold">{run.model}</span>
                      <span>•</span>
                      <span>T: {run.hyperparameters.temperature.toFixed(2)}</span>
                      <span>•</span>
                      <span>P: {run.hyperparameters.topP.toFixed(2)}</span>
                      <span>•</span>
                      <span>Tokens: {run.response.usage?.totalTokens}</span>
                      <span>•</span>
                      <span>Latency: {run.response.latencyMs} ms</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(run.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-650 hover:text-red-400 rounded transition-opacity cursor-pointer hover:bg-slate-900"
                    title="Delete entry"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            ) : (
              <div className="p-12 text-center text-slate-500 space-y-2 border border-dashed border-white/5 rounded-xl">
                <Play className="h-5 w-5 mx-auto text-slate-655 text-slate-650" />
                <p className="text-xs font-bold text-slate-400">No runs recorded in database</p>
                <p className="text-[10px] leading-normal text-slate-500 max-w-xs mx-auto">
                  Adjust parameters, load prompt presets, and click generation to build your history board.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
