'use client';

import React, { useState } from 'react';
import { Sliders, HelpCircle, RefreshCw, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { Hyperparameters } from '../../types/hyperparameters';
import { experimentPresets } from '../../data/experimentPresets';

interface HyperparameterPanelProps {
  hyperparameters: Hyperparameters;
  setHyperparameters: (val: Hyperparameters) => void;
  selectedPreset: string;
  setSelectedPreset: (val: string) => void;
}

export default function HyperparameterPanel({
  hyperparameters,
  setHyperparameters,
  selectedPreset,
  setSelectedPreset,
}: HyperparameterPanelProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [stopInput, setStopInput] = useState('');

  const updateParam = <K extends keyof Hyperparameters>(key: K, value: Hyperparameters[K]) => {
    setHyperparameters({
      ...hyperparameters,
      [key]: value,
    });
    // Reset preset to 'custom' since user modified sliders manually
    if (selectedPreset !== 'custom') {
      setSelectedPreset('custom');
    }
  };

  const handlePresetChange = (presetId: string) => {
    setSelectedPreset(presetId);
    const preset = experimentPresets.find((p) => p.id === presetId);
    if (preset) {
      setHyperparameters({ ...preset.hyperparameters });
      if (preset.hyperparameters.stopSequences) {
        setStopInput(preset.hyperparameters.stopSequences.join(', '));
      } else {
        setStopInput('');
      }
    }
  };

  const handleStopInputChange = (val: string) => {
    setStopInput(val);
    const sequences = val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    updateParam('stopSequences', sequences.length > 0 ? sequences : undefined);
  };

  return (
    <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-6 shadow-xl flex flex-col justify-between h-full">
      <div className="space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-white/5">
          <div className="flex items-center space-x-2">
            <Sliders className="h-4.5 w-4.5 text-indigo-400" />
            <h2 className="text-sm font-bold text-slate-200 font-sans tracking-wide">Parameter Tuning</h2>
          </div>

          <button
            onClick={() => handlePresetChange('balanced')}
            className="p-1 text-slate-500 hover:text-slate-300 rounded hover:bg-slate-900 transition-colors"
            title="Reset to default settings"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Experiment Preset Selector */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Experiment Presets</span>
            <span className="text-[9px] text-indigo-400 font-semibold flex items-center space-x-1">
              <Sparkles className="h-2.5 w-2.5" />
              <span>Modes</span>
            </span>
          </label>
          <select
            value={selectedPreset}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2.5 focus:border-indigo-500 outline-none cursor-pointer"
          >
            <option value="custom">⚙️ Custom Settings</option>
            {experimentPresets.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.name}
              </option>
            ))}
          </select>
          {selectedPreset !== 'custom' && (
            <p className="text-[10px] text-indigo-300/80 leading-relaxed px-1">
              {experimentPresets.find((p) => p.id === selectedPreset)?.description}
            </p>
          )}
        </div>

        {/* Sliders Block */}
        <div className="space-y-5">
          {/* Temperature */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-300 flex items-center space-x-1.5">
                <span>Temperature</span>
                <span title="Controls response randomness. Lower (0.2) is focused and deterministic; higher (1.2) is creative and diverse." className="cursor-help">
                  <HelpCircle className="h-3 w-3 text-slate-600" />
                </span>
              </span>
              <span className="font-mono text-indigo-400 font-bold px-2 py-0.5 bg-indigo-500/10 rounded-md">
                {hyperparameters.temperature.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="0.0"
              max="2.0"
              step="0.05"
              value={hyperparameters.temperature}
              onChange={(e) => updateParam('temperature', parseFloat(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[9px] font-semibold text-slate-500 uppercase tracking-widest px-0.5">
              <span>Predictable (Cold)</span>
              <span>Balanced</span>
              <span>Chaotic (Hot)</span>
            </div>
          </div>

          {/* Top-P */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-300 flex items-center space-x-1.5">
                <span>Top-P (Nucleus)</span>
                <span title="Limits options to a cumulative probability percentage. E.g. at 0.9, only tokens constituting the top 90% are sampled." className="cursor-help">
                  <HelpCircle className="h-3 w-3 text-slate-600" />
                </span>
              </span>
              <span className="font-mono text-indigo-400 font-bold px-2 py-0.5 bg-indigo-500/10 rounded-md">
                {hyperparameters.topP.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min="0.0"
              max="1.0"
              step="0.05"
              value={hyperparameters.topP}
              onChange={(e) => updateParam('topP', parseFloat(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[9px] font-semibold text-slate-500 uppercase tracking-widest px-0.5">
              <span>Pruned (Narrow)</span>
              <span>Standard</span>
              <span>Broad (Full)</span>
            </div>
          </div>

          {/* Max Tokens */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-300 flex items-center space-x-1.5">
                <span>Max Tokens</span>
                <span title="Limits output length. Approx 1 token = 4 characters of English text." className="cursor-help">
                  <HelpCircle className="h-3 w-3 text-slate-600" />
                </span>
              </span>
              <span className="font-mono text-indigo-400 font-bold px-2 py-0.5 bg-indigo-500/10 rounded-md">
                {hyperparameters.maxTokens}
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="1000"
              step="10"
              value={hyperparameters.maxTokens}
              onChange={(e) => updateParam('maxTokens', parseInt(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[9px] font-semibold text-slate-500 uppercase tracking-widest px-0.5">
              <span>Short (50)</span>
              <span>Medium (500)</span>
              <span>Long (1000)</span>
            </div>
          </div>
        </div>

        {/* Collapsible Advanced Parameters */}
        <div className="border-t border-white/5 pt-4">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center justify-between w-full text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <span>ADVANCED PARAMETERS (PHASE 3)</span>
            {showAdvanced ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>

          {showAdvanced && (
            <div className="space-y-5 mt-4 animate-fade-in">
              {/* Frequency Penalty */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-400 flex items-center space-x-1.5">
                    <span>Frequency Penalty</span>
                  </span>
                  <span className="font-mono text-indigo-400/80 text-[10px] font-bold px-1.5 py-0.5 bg-indigo-500/5 rounded">
                    {(hyperparameters.frequencyPenalty ?? 0.0).toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min="-2.0"
                  max="2.0"
                  step="0.1"
                  value={hyperparameters.frequencyPenalty ?? 0.0}
                  onChange={(e) => updateParam('frequencyPenalty', parseFloat(e.target.value))}
                  className="w-full h-0.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-indigo-400"
                />
              </div>

              {/* Presence Penalty */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-400 flex items-center space-x-1.5">
                    <span>Presence Penalty</span>
                  </span>
                  <span className="font-mono text-indigo-400/80 text-[10px] font-bold px-1.5 py-0.5 bg-indigo-500/5 rounded">
                    {(hyperparameters.presencePenalty ?? 0.0).toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min="-2.0"
                  max="2.0"
                  step="0.1"
                  value={hyperparameters.presencePenalty ?? 0.0}
                  onChange={(e) => updateParam('presencePenalty', parseFloat(e.target.value))}
                  className="w-full h-0.5 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-indigo-400"
                />
              </div>

              {/* Seed */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
                  <span>Random Seed</span>
                </label>
                <input
                  type="number"
                  placeholder="e.g. 42 (blank for random)"
                  value={hyperparameters.seed !== undefined ? hyperparameters.seed : ''}
                  onChange={(e) => updateParam('seed', e.target.value !== '' ? parseInt(e.target.value) : undefined)}
                  className="w-full bg-slate-950 border border-slate-900 text-slate-200 text-xs rounded-lg px-3 py-2 focus:border-indigo-500 outline-none"
                />
              </div>

              {/* Stop Sequences */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
                  <span>Stop Sequences</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Stop, \n, End (comma separated)"
                  value={stopInput}
                  onChange={(e) => handleStopInputChange(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 text-slate-200 text-xs rounded-lg px-3 py-2 focus:border-indigo-500 outline-none placeholder:text-slate-800"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 border-t border-white/5 pt-4 bg-[#020617]/30 rounded-lg p-3 border border-dashed border-white/5">
        <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider mb-1.5 flex items-center space-x-1">
          <span>🧠 Quick Tip</span>
        </h4>
        <p className="text-[10px] text-slate-400 leading-normal">
          If doing **structured extraction (JSON)**, keep Temperature low (0.1 - 0.2) to prevent syntax breakage. If writing a **creative story**, warm it up to 1.1!
        </p>
      </div>
    </div>
  );
}
