'use client';

import React, { useState, useEffect } from 'react';
import {
  Columns,
  ArrowLeft,
  Trash2,
  HelpCircle,
  FileText,
  Clock,
  Star,
  DollarSign,
  Play,
  Loader,
  CheckCircle,
  AlertCircle,
  Copy,
  Check
} from 'lucide-react';
import Link from 'next/link';
import { GenerationRun } from '../../types/generation';
import { jsonSchemas } from '../../data/jsonSchemas';
import { computeRepetitionScore, computeDiversityScore, computeReadabilityScore } from '../../lib/evaluator';

export default function ComparePage() {
  const [activeView, setActiveView] = useState<'static' | 'tournament'>('static');
  
  // Static Comparison states
  const [compareRuns, setCompareRuns] = useState<GenerationRun[]>([]);
  const [copiedStates, setCopiedStates] = useState<{ [id: string]: boolean }>({});

  // Tournament States
  const [tournamentPrompt, setTournamentPrompt] = useState('Write an optimized binary search function in Python. Add clean comments.');
  const [tournamentSystem, setTournamentSystem] = useState('You are a senior software engineer who writes concise, highly performant code.');
  const [selectedTournamentModels, setSelectedTournamentModels] = useState<string[]>([
    'gpt-4.1-mini',
    'gemini-2.5-flash',
    'gpt-4o-mini'
  ]);
  const [tournamentTemp, setTournamentTemp] = useState<number>(0.3);
  const [tournamentMaxTokens, setTournamentMaxTokens] = useState<number>(300);
  
  const [tournamentRunning, setTournamentRunning] = useState(false);
  const [tournamentResults, setTournamentResults] = useState<{
    [model: string]: {
      loading: boolean;
      output: string;
      latencyMs?: number;
      totalTokens?: number;
      costEstimate?: number;
      error?: string;
    };
  }>({});

  const availableTournamentModels = [
    { id: 'gpt-4.1-mini', name: 'Mock GPT-4.1 Mini', provider: 'Simulated' },
    { id: 'llama-3.1-8b', name: 'Mock Llama 3.1 8B', provider: 'Simulated' },
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', provider: 'Google Gemini' },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'OpenAI' },
    { id: 'llama3', name: 'Ollama Llama 3 (Local)', provider: 'Local' }
  ];

  // Sync with localStorage on mount
  useEffect(() => {
    loadComparedRuns();
  }, []);

  const loadComparedRuns = () => {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem('hyperparameter_playground_compare') || '[]';
        setCompareRuns(JSON.parse(raw));
      } catch (err) {
        console.error('Failed to parse compared runs', err);
      }
    }
  };

  const handleRemove = (id: string) => {
    if (typeof window !== 'undefined') {
      const updated = compareRuns.filter((r) => r.id !== id);
      localStorage.setItem('hyperparameter_playground_compare', JSON.stringify(updated));
      setCompareRuns(updated);
    }
  };

  const handleClearAll = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('hyperparameter_playground_compare');
      setCompareRuns([]);
    }
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedStates((prev) => ({ ...prev, [id]: false }));
    }, 1500);
  };

  // Launch Multi-Model Tournament in parallel
  const handleLaunchTournament = async () => {
    if (!tournamentPrompt.trim() || selectedTournamentModels.length === 0) return;

    setTournamentRunning(true);
    
    // Initialize results structure with loaders
    const initialResults: typeof tournamentResults = {};
    selectedTournamentModels.forEach((m) => {
      initialResults[m] = { loading: true, output: '' };
    });
    setTournamentResults(initialResults);

    // Concurrently dispatch generation API completions
    const promises = selectedTournamentModels.map(async (modelId) => {
      // Gather client key overrides if saved
      let clientApiKey = '';
      if (typeof window !== 'undefined') {
        if (modelId.startsWith('gemini-')) {
          clientApiKey = localStorage.getItem('gemini_api_key') || '';
        } else if (modelId.startsWith('gpt-')) {
          clientApiKey = localStorage.getItem('openai_api_key') || '';
        }
      }

      try {
        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: tournamentPrompt,
            systemPrompt: tournamentSystem || undefined,
            model: modelId,
            temperature: tournamentTemp,
            maxTokens: tournamentMaxTokens,
            clientApiKey
          })
        });

        const resJson = await res.json();
        
        if (!res.ok) {
          throw new Error(resJson.error || 'Server error');
        }

        // On successful completion, update columns dynamically in real-time
        setTournamentResults((prev) => ({
          ...prev,
          [modelId]: {
            loading: false,
            output: resJson.output,
            latencyMs: resJson.latencyMs,
            totalTokens: resJson.usage.totalTokens,
            costEstimate: resJson.costEstimate
          }
        }));

        // Push run to storage runs history silently for analytics
        if (typeof window !== 'undefined') {
          try {
            const rawStorage = localStorage.getItem('hyperparameter_playground_runs') || '[]';
            const runs = JSON.parse(rawStorage);
            
            // Linguistic analysis
            const rep = computeRepetitionScore(resJson.output);
            const div = computeDiversityScore(resJson.output);
            const read = computeReadabilityScore(resJson.output);

            const newRun = {
              id: `run_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              prompt: tournamentPrompt,
              systemPrompt: tournamentSystem || undefined,
              model: modelId,
              hyperparameters: { temperature: tournamentTemp, topP: 1.0, maxTokens: tournamentMaxTokens },
              response: resJson,
              isFavorite: false,
              name: `Tournament ${modelId} Run`,
              createdAt: new Date().toISOString(),
              evaluation: {
                repetitionScore: rep,
                diversityScore: div,
                readabilityScore: read.score,
                readabilityLabel: read.label
              }
            };
            runs.unshift(newRun);
            localStorage.setItem('hyperparameter_playground_runs', JSON.stringify(runs));
          } catch (e) {
            console.error('Failed to log tournament run to history', e);
          }
        }

      } catch (err: any) {
        setTournamentResults((prev) => ({
          ...prev,
          [modelId]: {
            loading: false,
            output: '',
            error: err.message || 'Generation failed.'
          }
        }));
      }
    });

    await Promise.all(promises);
    setTournamentRunning(false);
  };

  const handleToggleModelSelection = (id: string) => {
    if (selectedTournamentModels.includes(id)) {
      setSelectedTournamentModels(selectedTournamentModels.filter((m) => m !== id));
    } else {
      if (selectedTournamentModels.length >= 3) {
        alert('You can run a tournament with a maximum of 3 models at once.');
        return;
      }
      setSelectedTournamentModels([...selectedTournamentModels, id]);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-transparent p-6 rounded-2xl border border-white/5 shadow-md">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Link
              href="/"
              className="p-1 rounded-lg text-slate-500 hover:text-white hover:bg-slate-900 transition-colors mr-1 cursor-pointer"
              title="Return to Playground"
            >
              <ArrowLeft className="h-4.5 w-4.5" />
            </Link>
            <h2 className="text-xl font-extrabold text-white flex items-center space-x-2 tracking-tight">
              <Columns className="h-5 w-5 text-indigo-400" />
              <span>Multi-Run Comparison Dashboard</span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            Compare completions side-by-side. Inspect parameter impacts or dispatch parallel prompts across providers in real-time.
          </p>
        </div>

        {/* View Mode selection tabs */}
        <div className="flex p-0.5 bg-slate-950/80 border border-slate-900 rounded-lg text-[10px] font-bold uppercase tracking-wider text-slate-550 w-full sm:w-auto">
          <button
            onClick={() => setActiveView('static')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded transition-all cursor-pointer ${
              activeView === 'static' ? 'bg-slate-900 text-white border border-white/5' : 'hover:text-slate-350'
            }`}
          >
            Static Compare ({compareRuns.length})
          </button>
          <button
            onClick={() => setActiveView('tournament')}
            className={`flex-1 sm:flex-initial px-4 py-2 rounded transition-all cursor-pointer ${
              activeView === 'tournament' ? 'bg-slate-900 text-indigo-400 border border-white/5' : 'hover:text-slate-350'
            }`}
          >
            🔥 Multi-Model Tournament
          </button>
        </div>
      </div>

      {activeView === 'static' && (
        <div className="space-y-8">
          {compareRuns.length > 0 && (
            <div className="flex justify-end">
              <button
                onClick={handleClearAll}
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-[10px] font-bold text-red-400 hover:text-red-300 bg-red-950/20 hover:bg-red-950/30 border border-red-900/20 transition-all cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
                <span>Clear Compare Cards</span>
              </button>
            </div>
          )}

          {compareRuns.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
              {compareRuns.map((run, index) => (
                <div
                  key={run.id}
                  className="glass-panel p-5 bg-[#0b1528]/60 border border-white/5 shadow-xl relative flex flex-col justify-between"
                >
                  <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 opacity-60"></div>
                  
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex justify-between items-center pb-3 border-b border-white/5">
                      <div className="text-left">
                        <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
                          Run {index + 1}: {run.name || 'Experiment'}
                        </h3>
                        <p className="text-[9px] text-slate-500 font-semibold font-mono mt-0.5">ID: {run.id.split('_')[1] || run.id}</p>
                      </div>

                      <button
                        onClick={() => handleRemove(run.id)}
                        className="p-1 rounded text-slate-550 hover:text-red-400 hover:bg-slate-900 transition-colors cursor-pointer"
                        title="Remove from comparison"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Parameters grid */}
                    <div className="bg-slate-950/45 p-3 rounded-lg border border-slate-900 grid grid-cols-2 gap-2 text-[10px] text-left">
                      <div>
                        <p className="text-slate-505 font-bold uppercase tracking-wider">Model</p>
                        <p className="text-slate-300 font-semibold truncate font-mono text-[9px] mt-0.5">{run.model}</p>
                      </div>
                      <div>
                        <p className="text-indigo-400 font-bold uppercase tracking-wider">Temperature</p>
                        <p className="text-indigo-300 font-bold font-mono mt-0.5">{run.hyperparameters.temperature.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-purple-400 font-bold uppercase tracking-wider">Top-P</p>
                        <p className="text-purple-300 font-bold font-mono mt-0.5">{run.hyperparameters.topP.toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-fuchsia-400 font-bold uppercase tracking-wider">Max Tokens</p>
                        <p className="text-fuchsia-300 font-bold font-mono mt-0.5">{run.hyperparameters.maxTokens}</p>
                      </div>
                    </div>

                    {/* Prompt summary */}
                    <div className="space-y-1 bg-slate-950/30 p-2.5 rounded-lg border border-white/2 text-left">
                      <p className="text-[8px] font-bold text-slate-505 uppercase tracking-widest">Prompt Preview</p>
                      <p className="text-[10px] text-slate-400 line-clamp-2 leading-normal italic">
                        "{run.prompt}"
                      </p>
                    </div>

                    {/* Output completion */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <p className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest flex items-center space-x-1">
                          <FileText className="h-3 w-3" />
                          <span>Output Completion</span>
                        </p>
                        
                        <button
                          onClick={() => handleCopyText(run.id, run.response.output)}
                          className="p-1 rounded bg-slate-950 border border-slate-900 text-[10px] font-semibold text-slate-500 hover:text-white transition-colors cursor-pointer flex items-center space-x-1"
                        >
                          {copiedStates[run.id] ? (
                            <>
                              <Check className="h-2.5 w-2.5 text-green-500" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-2.5 w-2.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                      </div>
                      
                      <div className="bg-slate-950/30 border border-slate-900/60 rounded-xl p-3.5 min-h-[160px] max-h-[250px] overflow-y-auto text-[11px] text-slate-205 leading-relaxed font-sans whitespace-pre-wrap text-left">
                        {run.response.output}
                      </div>
                    </div>

                    {/* Metadata aggregates footer */}
                    <div className="border-t border-white/5 pt-3.5 grid grid-cols-3 gap-2 text-center text-slate-500 text-[9px] font-bold">
                      <div className="bg-slate-950/20 p-2 border border-white/1 rounded-lg">
                        <p className="text-slate-600 uppercase tracking-wider">Latency</p>
                        <p className="text-xs font-mono text-slate-300 mt-0.5">{run.response.latencyMs} ms</p>
                      </div>
                      <div className="bg-slate-950/20 p-2 border border-white/1 rounded-lg">
                        <p className="text-slate-600 uppercase tracking-wider">Total Tokens</p>
                        <p className="text-xs font-mono text-slate-300 mt-0.5">{run.response.usage.totalTokens}</p>
                      </div>
                      <div className="bg-slate-950/20 p-2 border border-white/1 rounded-lg">
                        <p className="text-slate-600 uppercase tracking-wider">Est. Cost</p>
                        <p className="text-xs font-mono text-slate-300 mt-0.5">
                          {run.response.costEstimate !== undefined && run.response.costEstimate > 0 ? (
                            `$${run.response.costEstimate.toFixed(5)}`
                          ) : (
                            'Free'
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="glass-panel p-16 bg-[#0c1527]/25 border border-white/5 border-dashed rounded-3xl flex flex-col items-center justify-center space-y-4 max-w-xl mx-auto shadow-xl">
              <div className="p-4 bg-slate-900 rounded-full text-indigo-400">
                <Columns className="h-8 w-8" />
              </div>
              <div className="space-y-1 text-center">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest">Comparison Board is Empty</h3>
                <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                  No runs selected. Open the **Playground**, look at the dynamic card of any successful run in the right column, and click the **Columns icon** (Add to side-by-side comparison).
                </p>
              </div>
              
              <Link
                href="/"
                className="flex items-center space-x-1.5 px-4.5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/15 cursor-pointer"
              >
                <span>Go to Playground</span>
              </Link>
            </div>
          )}
        </div>
      )}

      {activeView === 'tournament' && (
        <div className="space-y-8 text-left">
          {/* Configuration Form Card */}
          <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 shadow-xl space-y-5">
            <div className="flex items-center space-x-2 pb-2 border-b border-white/5">
              <Play className="h-4.5 w-4.5 text-indigo-400 fill-indigo-400/25" />
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Tournament Configurator</h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column: Models Selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Included Tournament Competitors (Max 3)</label>
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {availableTournamentModels.map((model) => {
                    const isSelected = selectedTournamentModels.includes(model.id);
                    return (
                      <button
                        key={model.id}
                        onClick={() => handleToggleModelSelection(model.id)}
                        className={`flex items-center justify-between w-full px-3 py-2 text-xs rounded-lg border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600/10 border-indigo-500/30 text-white font-bold'
                            : 'bg-slate-950 border-slate-900 text-slate-400 hover:bg-slate-900'
                        }`}
                      >
                        <span>{model.name}</span>
                        <span className="text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-500 font-bold">
                          {model.provider}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Middle Column: Hyperparameters sliders */}
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-350">
                    <span>Tournament Temperature</span>
                    <span className="font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">{tournamentTemp.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.5"
                    step="0.1"
                    value={tournamentTemp}
                    onChange={(e) => setTournamentTemp(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs font-semibold text-slate-350">
                    <span>Max Length Cutoff</span>
                    <span className="font-mono text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">{tournamentMaxTokens}</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="600"
                    step="50"
                    value={tournamentMaxTokens}
                    onChange={(e) => setTournamentMaxTokens(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                </div>
              </div>

              {/* Right Column: Prompts configurations */}
              <div className="space-y-3 flex flex-col justify-end">
                <div className="space-y-1.5 text-xs text-slate-400 bg-slate-950/45 p-3 rounded-lg border border-slate-900 leading-normal">
                  <p className="font-bold text-[9px] text-indigo-400 uppercase tracking-widest">⚡ Multi-Model Promise Dispatch</p>
                  <p className="text-[9px] text-slate-500">
                    Concurrently routes requests to OpenAI, Google, and local proxies. Resolve answers and comparison parameters side-by-side.
                  </p>
                </div>
              </div>
            </div>

            {/* Prompt fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wider">Tournament System Instruction (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Write in a clear, professional style..."
                  value={tournamentSystem}
                  onChange={(e) => setTournamentSystem(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 text-slate-200 text-xs rounded-lg px-3 py-2.5 focus:border-indigo-500 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-455 uppercase tracking-wider">Unified Prompt Input</label>
                <div className="relative border border-slate-900 rounded-lg bg-slate-950 flex items-center px-3 py-1">
                  <input
                    type="text"
                    value={tournamentPrompt}
                    onChange={(e) => setTournamentPrompt(e.target.value)}
                    placeholder="Enter prompt to execute across models in parallel..."
                    className="w-full bg-transparent text-slate-100 text-xs outline-none py-1.5"
                  />
                  <button
                    onClick={handleLaunchTournament}
                    disabled={tournamentRunning || !tournamentPrompt.trim() || selectedTournamentModels.length === 0}
                    className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                  >
                    {tournamentRunning ? <Loader className="h-3 w-3 animate-spin text-white" /> : <Play className="h-3 w-3 text-white fill-current" />}
                    <span>Launch</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Tournament Side-by-Side Live Grid */}
          {selectedTournamentModels.length > 0 && Object.keys(tournamentResults).length > 0 && (
            <div className={`grid grid-cols-1 md:grid-cols-${Math.min(3, selectedTournamentModels.length)} gap-6 items-start`}>
              {selectedTournamentModels.map((modelId) => {
                const result = tournamentResults[modelId];
                if (!result) return null;

                return (
                  <div
                    key={modelId}
                    className={`glass-panel p-5 bg-[#0b1528]/60 border border-white/5 shadow-xl relative flex flex-col justify-between transition-all ${
                      result.loading ? 'border-indigo-500/20 shadow-indigo-500/2' : ''
                    }`}
                  >
                    <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 opacity-60"></div>
                    
                    <div className="space-y-4">
                      {/* Column Header */}
                      <div className="flex justify-between items-center pb-3 border-b border-white/5">
                        <div>
                          <h3 className="text-xs font-black text-indigo-400 uppercase tracking-wider">
                            {modelId.replace('gemini-', 'Gemini ').replace('gpt-', 'GPT ').substring(0, 18)}
                          </h3>
                          <p className="text-[9px] text-slate-500 uppercase tracking-widest font-semibold mt-0.5">Live Tournament Column</p>
                        </div>
                        {result.loading && <Loader className="h-3.5 w-3.5 text-indigo-400 animate-spin" />}
                        {!result.loading && !result.error && <CheckCircle className="h-3.5 w-3.5 text-green-500" />}
                        {result.error && <AlertCircle className="h-3.5 w-3.5 text-red-400" />}
                      </div>

                      {/* Prompt Output Display */}
                      <div className="space-y-1.5 min-h-[220px] flex flex-col justify-between">
                        {result.loading ? (
                          <div className="flex flex-col items-center justify-center p-12 text-slate-500 space-y-2 flex-grow">
                            <Loader className="h-6 w-6 animate-spin text-indigo-400" />
                            <p className="text-[10px] uppercase font-bold tracking-wider animate-pulse">Waiting for proxy...</p>
                          </div>
                        ) : result.error ? (
                          <div className="p-4 rounded-xl bg-red-950/20 border border-red-900/10 text-red-400 text-xs flex flex-col items-center justify-center space-y-1.5 flex-grow">
                            <AlertCircle className="h-5 w-5" />
                            <p className="font-bold text-[10px] uppercase">Execution Failure</p>
                            <p className="text-[9px] text-red-300 leading-normal text-center">{result.error}</p>
                          </div>
                        ) : (
                          <div className="space-y-3 flex-grow flex flex-col justify-between">
                            <div className="bg-slate-950/30 border border-slate-900/60 rounded-xl p-3.5 min-h-[160px] max-h-[260px] overflow-y-auto text-[11px] text-slate-205 leading-relaxed font-sans whitespace-pre-wrap">
                              {result.output}
                            </div>

                            {/* Score badges */}
                            <div className="border-t border-white/5 pt-3 grid grid-cols-3 gap-2 text-center text-slate-500 text-[9px] font-bold">
                              <div className="bg-slate-950/20 p-2 border border-white/1 rounded-lg">
                                <p className="text-slate-600 uppercase tracking-wider">Latency</p>
                                <p className="text-xs font-mono text-slate-300 mt-0.5">{result.latencyMs} ms</p>
                              </div>
                              <div className="bg-slate-950/20 p-2 border border-white/1 rounded-lg">
                                <p className="text-slate-600 uppercase tracking-wider">Tokens</p>
                                <p className="text-xs font-mono text-slate-300 mt-0.5">{result.totalTokens}</p>
                              </div>
                              <div className="bg-slate-950/20 p-2 border border-white/1 rounded-lg">
                                <p className="text-slate-600 uppercase tracking-wider">Est. Cost</p>
                                <p className="text-xs font-mono text-slate-300 mt-0.5">
                                  {result.costEstimate !== undefined && result.costEstimate > 0 ? (
                                    `$${result.costEstimate.toFixed(5)}`
                                  ) : (
                                    'Free'
                                  )}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
