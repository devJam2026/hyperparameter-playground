'use client';

import React, { useState } from 'react';
import { Sparkles, Terminal, MessageSquare, ListFilter, HelpCircle, FileJson, ChevronDown, ChevronUp } from 'lucide-react';
import { promptPresets, PromptPreset } from '../../data/promptPresets';
import { jsonSchemas, JsonSchemaTemplate } from '../../data/jsonSchemas';

interface PromptInputProps {
  prompt: string;
  setPrompt: (val: string) => void;
  systemPrompt: string;
  setSystemPrompt: (val: string) => void;
  selectedModel: string;
  setSelectedModel: (val: string) => void;
  onLoadPreset?: (preset: PromptPreset) => void;
  // Structured Output settings:
  jsonModeEnabled: boolean;
  setJsonModeEnabled: (val: boolean) => void;
  selectedSchema: string;
  setSelectedSchema: (val: string) => void;
  customFields: string;
  setCustomFields: (val: string) => void;
}

export default function PromptInput({
  prompt,
  setPrompt,
  systemPrompt,
  setSystemPrompt,
  selectedModel,
  setSelectedModel,
  onLoadPreset,
  jsonModeEnabled,
  setJsonModeEnabled,
  selectedSchema,
  setSelectedSchema,
  customFields,
  setCustomFields,
}: PromptInputProps) {
  const [showSystem, setShowSystem] = useState(false);
  const [showSchemaDrawer, setShowSchemaDrawer] = useState(false);

  const handlePresetSelect = (presetId: string) => {
    if (!presetId) return;
    const preset = promptPresets.find((p) => p.id === presetId);
    if (preset) {
      setPrompt(preset.prompt);
      if (preset.systemPrompt) {
        setSystemPrompt(preset.systemPrompt);
        setShowSystem(true);
      }
      if (preset.recommendedModel) {
        setSelectedModel(preset.recommendedModel);
      }
      if (onLoadPreset) {
        onLoadPreset(preset);
      }
    }
  };

  const estTokens = Math.round((prompt.length + (systemPrompt?.length || 0)) / 4);

  const models = [
    { id: 'gpt-4.1-mini', name: 'Mock GPT-4.1 Mini (Simulated)', group: 'Simulated Models' },
    { id: 'llama-3.1-8b', name: 'Mock Llama 3.1 8B (Simulated)', group: 'Simulated Models' },
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', group: 'Google Gemini' },
    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', group: 'Google Gemini' },
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', group: 'Google Gemini' },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', group: 'OpenAI' },
    { id: 'gpt-4o', name: 'GPT-4o', group: 'OpenAI' },
    { id: 'llama3', name: 'Ollama Llama 3 (Local)', group: 'Ollama Local' },
    { id: 'mistral', name: 'Ollama Mistral (Local)', group: 'Ollama Local' },
  ];

  const currentSchema = jsonSchemas.find((s) => s.id === selectedSchema);

  return (
    <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-white/5">
        <div className="flex items-center space-x-2">
          <Terminal className="h-4.5 w-4.5 text-indigo-400" />
          <h2 className="text-sm font-bold text-slate-200">Execution Configuration</h2>
        </div>

        {/* Preset Loader Dropdown */}
        <div className="flex items-center space-x-2">
          <ListFilter className="h-3.5 w-3.5 text-slate-500" />
          <select
            onChange={(e) => handlePresetSelect(e.target.value)}
            defaultValue=""
            className="bg-slate-900 border border-slate-800 text-slate-300 text-xs rounded-lg px-2.5 py-1.5 focus:border-indigo-500 outline-none cursor-pointer hover:bg-slate-800 transition-colors"
          >
            <option value="" disabled>Load Prompt Preset...</option>
            {promptPresets.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.category === 'interview' ? '💼' : preset.category === 'creative' ? '🎨' : '📖'} {preset.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-4">
        {/* Model Selector and System Prompt Toggle */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 flex items-center justify-between">
              <span>Target Model</span>
              <span className="text-[10px] text-slate-600 font-semibold uppercase tracking-wide">Model Route</span>
            </label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2.5 focus:border-indigo-500 outline-none cursor-pointer"
            >
              {/* Group models */}
              {Array.from(new Set(models.map((m) => m.group))).map((groupName) => (
                <optgroup key={groupName} label={groupName} className="bg-[#091122] text-indigo-400 font-semibold text-[10px] py-1">
                  {models
                    .filter((m) => m.group === groupName)
                    .map((model) => (
                      <option key={model.id} value={model.id} className="text-slate-200 bg-slate-950 font-normal text-xs py-1.5">
                        {model.name}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2 flex-wrap items-end pb-1">
            <button
              onClick={() => setShowSystem(!showSystem)}
              className={`flex items-center space-x-2 px-3 py-2.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer justify-center ${
                showSystem
                  ? 'bg-indigo-600/10 text-indigo-300 border-indigo-500/25'
                  : 'bg-slate-950/45 text-slate-400 border-slate-800 hover:bg-slate-900'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">{showSystem ? 'Hide System' : 'Add System'}</span>
            </button>

            <button
              onClick={() => {
                setJsonModeEnabled(!jsonModeEnabled);
                setShowSchemaDrawer(!jsonModeEnabled);
              }}
              className={`flex items-center space-x-2 px-3 py-2.5 text-xs font-semibold rounded-lg border transition-all cursor-pointer justify-center ${
                jsonModeEnabled
                  ? 'bg-purple-600/10 text-purple-300 border-purple-500/25 shadow-inner'
                  : 'bg-slate-950/45 text-slate-400 border-slate-800 hover:bg-slate-900'
              }`}
            >
              <FileJson className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">{jsonModeEnabled ? 'JSON Mode ON' : 'JSON Mode OFF'}</span>
            </button>
          </div>
        </div>

        {/* Collapsible Structured Schema Configuration Drawer */}
        {jsonModeEnabled && (
          <div className="border border-purple-500/15 bg-purple-950/5 rounded-xl p-4.5 space-y-4 animate-fade-in text-left">
            <div className="flex justify-between items-center pb-2 border-b border-purple-950/20">
              <div className="flex items-center space-x-2">
                <FileJson className="h-4 w-4 text-purple-400" />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Structured Output Engine (Phase 6)</h4>
                  <p className="text-[9px] text-slate-400">Forces valid JSON matching required keys.</p>
                </div>
              </div>
              <button
                onClick={() => setShowSchemaDrawer(!showSchemaDrawer)}
                className="text-slate-450 hover:text-slate-200 cursor-pointer"
              >
                {showSchemaDrawer ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
            </div>

            {showSchemaDrawer && (
              <div className="space-y-4 animate-fade-in">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Select Template Schema */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wide">Extraction Target</label>
                    <select
                      value={selectedSchema}
                      onChange={(e) => setSelectedSchema(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 text-slate-200 text-xs rounded-lg px-2.5 py-2 focus:border-purple-500 outline-none cursor-pointer"
                    >
                      {jsonSchemas.map((schema) => (
                        <option key={schema.id} value={schema.id}>
                          {schema.name}
                        </option>
                      ))}
                      <option value="custom">⚙️ Custom Properties Schema</option>
                    </select>
                  </div>

                  {/* Schema fields indicators */}
                  <div className="space-y-1.5 text-xs text-slate-400 bg-slate-950/50 p-2.5 rounded-lg border border-slate-900 leading-normal">
                    {selectedSchema !== 'custom' && currentSchema ? (
                      <>
                        <p className="font-bold text-[10px] text-indigo-400 uppercase tracking-wider mb-1">Target Fields ({currentSchema.fields.length})</p>
                        <div className="flex flex-wrap gap-1 font-mono text-[9px]">
                          {currentSchema.fields.map((f) => (
                            <span key={f} className="bg-slate-900 border border-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                              {f}
                            </span>
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="font-bold text-[10px] text-purple-400 uppercase tracking-wider mb-1">Custom Validator Keys</p>
                        <p className="text-[9px] leading-relaxed text-slate-500">Provide comma-separated fields. The analyzer will inspect exact presence.</p>
                      </>
                    )}
                  </div>
                </div>

                {/* Custom Fields Input */}
                {selectedSchema === 'custom' && (
                  <div className="space-y-1.5 animate-fade-in text-left">
                    <label className="text-[10px] font-bold text-slate-450 uppercase tracking-wider">Required Schema Fields (Comma-Separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. name, age, salary, dateHired, remarks"
                      value={customFields}
                      onChange={(e) => setCustomFields(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 text-slate-200 text-xs rounded-lg px-3 py-2 focus:border-purple-500 outline-none placeholder:text-slate-800 font-mono"
                    />
                  </div>
                )}

                {/* Predefined preview template code block */}
                {selectedSchema !== 'custom' && currentSchema && (
                  <div className="space-y-1 text-left">
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Expected JSON Blueprint</p>
                    <pre className="bg-slate-950 text-[10px] text-indigo-350 p-3 rounded-lg border border-slate-900 font-mono leading-relaxed overflow-x-auto select-all max-h-32">
                      {currentSchema.templatePrompt.replace('Your response MUST be a valid JSON object containing exactly these fields:\n', '')}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Collapsible System Prompt */}
        {showSystem && (
          <div className="space-y-1.5 animate-fade-in">
            <label className="text-xs font-semibold text-slate-400 flex items-center space-x-1.5">
              <span>System Prompt</span>
              <span title="Sets the tone, persona, and behavioral rules for the generation before user input." className="cursor-help">
                <HelpCircle className="h-3 w-3 text-slate-600" />
              </span>
            </label>
            <textarea
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              placeholder="e.g. You are a professional solutions architect writing documentation..."
              className="w-full h-16 bg-slate-950 border border-slate-800 text-slate-200 text-xs rounded-lg p-3 focus:border-indigo-500 outline-none resize-none placeholder:text-slate-700 font-medium"
            />
          </div>
        )}

        {/* User Prompt */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-400 flex items-center justify-between">
            <span>User Prompt</span>
            <div className="flex space-x-2 text-[10px] text-slate-600 font-semibold uppercase tracking-wider">
              <span>{prompt.length} chars</span>
              <span>•</span>
              <span className="text-indigo-400">~{estTokens} est. tokens</span>
            </div>
          </label>
          <div className="relative border border-slate-800 focus-within:border-indigo-500/80 rounded-lg bg-slate-950 transition-all p-3">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={
                jsonModeEnabled
                  ? "Enter target text or document context to structure into JSON..."
                  : "Enter your prompt here (e.g. Write a short explanation of LLM temperature...)"
              }
              className="w-full h-32 bg-transparent text-slate-100 text-xs outline-none resize-none placeholder:text-slate-700 leading-relaxed font-medium"
            />
            <div className="absolute bottom-3 right-3 flex items-center space-x-1 text-[10px] text-slate-600">
              <Sparkles className="h-3 w-3 text-indigo-500/40" />
              <span>Shift+Enter to submit</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
