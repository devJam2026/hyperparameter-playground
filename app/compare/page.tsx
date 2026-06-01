'use client';

import React, { useState, useEffect } from 'react';
import { Columns, ArrowLeft, Trash2, HelpCircle, FileText, Activity, AlertCircle, Copy, Check } from 'lucide-react';
import Link from 'next/link';
import { GenerationRun } from '../../types/generation';

export default function ComparePage() {
  const [compareRuns, setCompareRuns] = useState<GenerationRun[]>([]);
  const [copiedStates, setCopiedStates] = useState<{ [id: string]: boolean }>({});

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
              <span>Side-by-Side Run Comparison</span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            Compare completions generated from different settings. Study how temperature, presence penalities, or model providers shift the focus, diversity, and style of answers.
          </p>
        </div>

        {compareRuns.length > 0 && (
          <button
            onClick={handleClearAll}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 bg-red-950/20 hover:bg-red-950/30 border border-red-900/20 transition-all cursor-pointer shadow-md"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Comparison</span>
          </button>
        )}
      </div>

      {compareRuns.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
          {compareRuns.map((run, index) => (
            <div
              key={run.id}
              className="glass-panel p-5 bg-[#0b1528]/60 border border-white/5 shadow-xl relative flex flex-col justify-between"
            >
              {/* Highlight number index */}
              <div className="absolute top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 opacity-60"></div>
              
              <div className="space-y-4">
                {/* Run Title and Remove Icon */}
                <div className="flex justify-between items-center pb-3 border-b border-white/5">
                  <div>
                    <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
                      Run {index + 1}: {run.name || 'Experiment'}
                    </h3>
                    <p className="text-[9px] text-slate-500 font-semibold font-mono mt-0.5">ID: {run.id.split('_')[1] || run.id}</p>
                  </div>

                  <button
                    onClick={() => handleRemove(run.id)}
                    className="p-1 rounded text-slate-500 hover:text-red-400 hover:bg-slate-900 transition-colors cursor-pointer"
                    title="Remove from comparison"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Hyperparameters comparison block */}
                <div className="bg-slate-950/45 p-3 rounded-lg border border-slate-900 grid grid-cols-2 gap-2 text-[10px]">
                  <div className="space-y-0.5">
                    <p className="text-slate-500 font-bold uppercase tracking-wider">Model</p>
                    <p className="text-slate-300 font-semibold truncate">{run.model}</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-indigo-400 font-bold uppercase tracking-wider">Temperature</p>
                    <p className="text-indigo-300 font-bold font-mono">{run.hyperparameters.temperature.toFixed(2)}</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-purple-400 font-bold uppercase tracking-wider">Top-P</p>
                    <p className="text-purple-300 font-bold font-mono">{run.hyperparameters.topP.toFixed(2)}</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-fuchsia-400 font-bold uppercase tracking-wider">Max Tokens</p>
                    <p className="text-fuchsia-300 font-bold font-mono">{run.hyperparameters.maxTokens}</p>
                  </div>
                  {(run.hyperparameters.frequencyPenalty ?? 0) !== 0 && (
                    <div className="space-y-0.5 col-span-2">
                      <p className="text-slate-500 font-bold uppercase tracking-wider">Frequency Penalty</p>
                      <p className="text-slate-400 font-semibold font-mono">{run.hyperparameters.frequencyPenalty}</p>
                    </div>
                  )}
                </div>

                {/* Combined prompt display */}
                <div className="space-y-1 bg-slate-950/30 p-2.5 rounded-lg border border-white/2">
                  <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Prompt</p>
                  <p className="text-[10px] text-slate-400 line-clamp-1 leading-normal italic">
                    "{run.prompt}"
                  </p>
                </div>

                {/* Generation result area */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <p className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest flex items-center space-x-1">
                      <FileText className="h-3 w-3" />
                      <span>Completion Output</span>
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
                  
                  <div className="bg-slate-950/30 border border-slate-900/60 rounded-xl p-3.5 min-h-[180px] max-h-[300px] overflow-y-auto text-[11px] text-slate-200 leading-relaxed font-sans whitespace-pre-wrap">
                    {run.response.output}
                  </div>
                </div>

                {/* Metric analytics */}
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
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Go to Playground</span>
          </Link>
        </div>
      )}
    </div>
  );
}
