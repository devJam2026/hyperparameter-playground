'use client';

import React, { useState } from 'react';
import {
  Copy,
  Check,
  Star,
  Trash2,
  Calendar,
  Clock,
  DollarSign,
  Tag,
  Columns,
  Edit3,
  Download,
  FileJson,
  CheckCircle,
  XCircle,
  HelpCircle,
  FileText,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';
import { GenerationRun } from '../../types/generation';
import { exportRunToJSON, exportRunToMarkdown } from '../../lib/exporters';

interface OutputCardProps {
  run: GenerationRun;
  onDelete?: (id: string) => void;
  onToggleFavorite?: (id: string) => void;
  onAddToCompare?: (run: GenerationRun) => void;
  onRename?: (id: string, newName: string) => void;
  isInCompare?: boolean;
}

export default function OutputCard({
  run,
  onDelete,
  onToggleFavorite,
  onAddToCompare,
  onRename,
  isInCompare = false,
}: OutputCardProps) {
  const [copied, setCopied] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [nameInput, setNameInput] = useState(run.name || '');
  const [activeTab, setActiveTab] = useState<'text' | 'structured' | 'evaluation'>('text');

  const handleCopy = () => {
    navigator.clipboard.writeText(run.response.output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleRenameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onRename && nameInput.trim() !== '') {
      onRename(run.id, nameInput.trim());
      setIsRenaming(false);
    }
  };

  const formattedDate = new Date(run.createdAt).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Try parsing structured output preview if active
  let jsonPreview: Record<string, unknown> | null = null;
  if (run.structured && run.structured.isValidJson) {
    try {
      let cleaned = run.response.output.trim();
      if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```(?:json)?\n/, '');
        cleaned = cleaned.replace(/\n```$/, '');
        cleaned = cleaned.trim();
      }
      jsonPreview = JSON.parse(cleaned);
    } catch {
      jsonPreview = null;
    }
  }

  return (
    <div className="glass-card p-6 bg-[#0c1527]/50 border border-white/5 shadow-lg relative group overflow-hidden transition-all hover:bg-[#0c1527]/60">
      {/* Visual Accent Glow Header */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-fuchsia-500 opacity-60"></div>

      <div className="space-y-4">
        {/* Title, Date, and Top Right Action Icons */}
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-1 flex-1">
            {isRenaming ? (
              <form onSubmit={handleRenameSubmit} className="flex items-center space-x-2">
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-xs rounded px-2 py-1 text-slate-100 outline-none focus:border-indigo-500"
                  autoFocus
                />
                <button type="submit" className="text-[10px] bg-indigo-600 hover:bg-indigo-500 text-white rounded px-2 py-1 cursor-pointer">
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsRenaming(false)}
                  className="text-[10px] text-slate-400 hover:text-white cursor-pointer"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <div className="flex items-center space-x-2">
                <h3 className="text-xs font-bold text-indigo-400 flex items-center space-x-1.5 uppercase tracking-wide">
                  <Tag className="h-3 w-3" />
                  <span>{run.name || `Experiment Run V1`}</span>
                </h3>
                {onRename && (
                  <button
                    onClick={() => setIsRenaming(true)}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-slate-300 transition-opacity p-0.5 cursor-pointer"
                    title="Rename Run"
                  >
                    <Edit3 className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}
            <div className="flex items-center space-x-2 text-[10px] text-slate-500 font-semibold">
              <Calendar className="h-3 w-3" />
              <span>{formattedDate}</span>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            {onToggleFavorite && (
              <button
                onClick={() => onToggleFavorite(run.id)}
                className={`p-1.5 rounded-lg hover:bg-slate-900 transition-colors cursor-pointer ${
                  run.isFavorite ? 'text-yellow-500' : 'text-slate-500 hover:text-slate-400'
                }`}
                title={run.isFavorite ? 'Remove from favorites' : 'Mark as favorite'}
              >
                <Star className="h-3.5 w-3.5 fill-current" />
              </button>
            )}

            {onAddToCompare && !isInCompare && (
              <button
                onClick={() => onAddToCompare(run)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-400 hover:bg-slate-900 transition-colors cursor-pointer"
                title="Add to side-by-side comparison"
              >
                <Columns className="h-3.5 w-3.5" />
              </button>
            )}

            {onDelete && (
              <button
                onClick={() => onDelete(run.id)}
                className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-slate-900 transition-colors cursor-pointer"
                title="Delete run from history"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Hyperparameter settings details badges */}
        <div className="flex flex-wrap gap-1.5 pb-2 border-b border-white/5">
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] font-bold text-slate-300">
            🤖 {run.model}
          </span>
          <span className="px-2 py-0.5 rounded bg-indigo-500/10 border border-indigo-500/10 text-[10px] font-bold text-indigo-300">
            T: {run.hyperparameters.temperature.toFixed(2)}
          </span>
          <span className="px-2 py-0.5 rounded bg-purple-500/10 border border-purple-500/10 text-[10px] font-bold text-purple-300">
            P: {run.hyperparameters.topP.toFixed(2)}
          </span>
          <span className="px-2 py-0.5 rounded bg-fuchsia-500/10 border border-fuchsia-500/10 text-[10px] font-bold text-fuchsia-300">
            Len: {run.hyperparameters.maxTokens}
          </span>
          {(run.hyperparameters.frequencyPenalty ?? 0) !== 0 && (
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-400">
              Freq: {run.hyperparameters.frequencyPenalty}
            </span>
          )}
          {(run.hyperparameters.presencePenalty ?? 0) !== 0 && (
            <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[10px] text-slate-400">
              Pres: {run.hyperparameters.presencePenalty}
            </span>
          )}
        </div>

        {/* Dynamic Navigation Tabs inside Output Card */}
        {(run.structured || run.evaluation) && (
          <div className="flex p-0.5 bg-slate-950/80 border border-slate-900 rounded-lg text-[10px] font-bold text-slate-500 uppercase tracking-wider">
            <button
              onClick={() => setActiveTab('text')}
              className={`flex-1 py-1.5 text-center rounded transition-all cursor-pointer ${
                activeTab === 'text'
                  ? 'bg-slate-900 text-white border border-white/5'
                  : 'hover:text-slate-300'
              }`}
            >
              Output Text
            </button>
            {run.structured && (
              <button
                onClick={() => setActiveTab('structured')}
                className={`flex-1 py-1.5 text-center rounded transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
                  activeTab === 'structured'
                    ? 'bg-slate-900 text-indigo-400 border border-white/5'
                    : 'hover:text-slate-300'
                }`}
              >
                <span>Structured JSON</span>
                {run.structured.isSchemaCompliant ? (
                  <CheckCircle className="h-3 w-3 text-green-500" />
                ) : (
                  <XCircle className="h-3 w-3 text-red-400" />
                )}
              </button>
            )}
            {run.evaluation && (
              <button
                onClick={() => setActiveTab('evaluation')}
                className={`flex-1 py-1.5 text-center rounded transition-all cursor-pointer flex items-center justify-center space-x-1.5 ${
                  activeTab === 'evaluation'
                    ? 'bg-slate-900 text-purple-400 border border-white/5'
                    : 'hover:text-slate-300'
                }`}
              >
                <span>Evaluations</span>
                <TrendingUp className="h-3 w-3 text-purple-400" />
              </button>
            )}
          </div>
        )}

        {/* Tab content viewer */}
        <div className="space-y-4 min-h-[180px]">
          {activeTab === 'text' && (
            <div className="space-y-4">
              {/* Collapsible original user prompt */}
              <div className="space-y-1 bg-slate-950/65 rounded-lg p-3 border border-slate-900">
                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Original Prompt</p>
                <p className="text-xs text-slate-300 leading-relaxed max-h-24 overflow-y-auto">
                  {run.prompt}
                </p>
              </div>

              {/* Generated completions Output panel */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center space-x-1">
                    <FileText className="h-3.5 w-3.5" />
                    <span>Completion Completion</span>
                  </p>
                  <div className="flex items-center space-x-1.5">
                    <button
                      onClick={() => exportRunToJSON(run)}
                      className="flex items-center space-x-1 text-[10px] font-semibold text-slate-500 hover:text-white transition-colors cursor-pointer px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800"
                      title="Export run log as raw JSON file"
                    >
                      <FileJson className="h-3 w-3 text-slate-500" />
                      <span>JSON</span>
                    </button>

                    <button
                      onClick={() => exportRunToMarkdown(run)}
                      className="flex items-center space-x-1 text-[10px] font-semibold text-slate-500 hover:text-white transition-colors cursor-pointer px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800"
                      title="Export run as styled Markdown document"
                    >
                      <Download className="h-3 w-3 text-slate-500" />
                      <span>Markdown</span>
                    </button>

                    <button
                      onClick={handleCopy}
                      className="flex items-center space-x-1 text-[10px] font-semibold text-slate-500 hover:text-white transition-colors cursor-pointer px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3 text-green-500" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <div className="bg-slate-950/40 border border-slate-900 rounded-lg p-4 min-h-[140px] max-h-[280px] overflow-y-auto text-xs text-slate-205 leading-relaxed font-sans whitespace-pre-wrap selection:bg-indigo-500/30">
                  {run.response.output}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'structured' && run.structured && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-xl flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="h-4 w-4 text-indigo-400" />
                  <div>
                    <h4 className="text-xs font-bold text-white">{run.structured.schemaName}</h4>
                    <p className="text-[9px] text-slate-400">Strict Schema Completeness Validation</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-indigo-400 font-mono">{run.structured.accuracy}%</p>
                  <p className="text-[9px] text-slate-500 uppercase font-semibold">Field Accuracy</p>
                </div>
              </div>

              {/* Status checklist */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className={`p-3 rounded-lg border flex items-center justify-between ${
                  run.structured.isValidJson
                    ? 'bg-green-500/5 border-green-500/10 text-green-400'
                    : 'bg-red-500/5 border-red-500/10 text-red-400'
                }`}>
                  <span className="font-semibold text-[11px]">Valid JSON Syntax</span>
                  {run.structured.isValidJson ? <CheckCircle className="h-4.5 w-4.5" /> : <XCircle className="h-4.5 w-4.5" />}
                </div>

                <div className={`p-3 rounded-lg border flex items-center justify-between ${
                  run.structured.isSchemaCompliant
                    ? 'bg-green-500/5 border-green-500/10 text-green-400'
                    : 'bg-red-500/5 border-red-500/10 text-red-400'
                }`}>
                  <span className="font-semibold text-[11px]">Schema Keys Match</span>
                  {run.structured.isSchemaCompliant ? <CheckCircle className="h-4.5 w-4.5" /> : <XCircle className="h-4.5 w-4.5" />}
                </div>
              </div>

              {/* Missing Fields list */}
              {run.structured.missingFields.length > 0 && (
                <div className="p-3 bg-red-950/20 border border-red-900/10 rounded-lg space-y-1.5 text-left">
                  <p className="text-[10px] font-bold text-red-400 uppercase tracking-wider flex items-center space-x-1">
                    <XCircle className="h-3 w-3" />
                    <span>Missing Required Fields ({run.structured.missingFields.length})</span>
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {run.structured.missingFields.map(f => (
                      <span key={f} className="text-[9px] font-semibold font-mono bg-red-950/50 text-red-400 border border-red-500/20 px-2 py-0.5 rounded">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Formatted properties grid */}
              {jsonPreview ? (
                <div className="space-y-2 text-left">
                  <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Extracted Properties Grid</p>
                  <div className="bg-slate-950/65 rounded-lg border border-slate-900 divide-y divide-slate-900 max-h-[180px] overflow-y-auto">
                    {Object.entries(jsonPreview).map(([key, val]) => (
                      <div key={key} className="p-2.5 text-xs grid grid-cols-3 gap-2">
                        <span className="font-mono text-slate-500 font-bold tracking-wider truncate">{key}</span>
                        <span className="col-span-2 text-slate-200 truncate font-semibold">
                          {typeof val === 'object' ? JSON.stringify(val) : String(val)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-slate-950/40 border border-dashed border-slate-900 rounded-lg text-center text-xs text-slate-500 leading-normal">
                  Unable to render properties grid. Output did not compile to a valid JSON key-value format.
                </div>
              )}
            </div>
          )}

          {activeTab === 'evaluation' && run.evaluation && (
            <div className="space-y-4 animate-fade-in text-left text-xs">
              <div className="p-3 bg-purple-500/5 border border-purple-500/10 rounded-xl">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-purple-400" />
                  <div>
                    <h4 className="text-xs font-bold text-white">Linguistic & Generation Metrics</h4>
                    <p className="text-[9px] text-slate-400">Statistical analysis of repetition, richness, and structures.</p>
                  </div>
                </div>
              </div>

              {/* Diversity Meter */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-bold text-slate-300">
                  <span>Lexical Diversity (Type-Token Ratio)</span>
                  <span className="text-purple-400 font-mono">{run.evaluation.diversityScore}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                  <div
                    className="bg-gradient-to-r from-purple-600 to-indigo-500 h-full rounded-full transition-all duration-500"
                    style={{ width: `${run.evaluation.diversityScore}%` }}
                  ></div>
                </div>
                <p className="text-[10px] text-slate-500 leading-normal">
                  {run.evaluation.diversityScore > 75
                    ? 'Excellent vocabulary diversity. The model avoids simple redundancy.'
                    : run.evaluation.diversityScore > 50
                    ? 'Average linguistic richness. To improve, try raising Temperature or Presence Penalty!'
                    : 'Low vocabulary diversity. Output contains repeating word patterns.'}
                </p>
              </div>

              {/* Repetition Meter */}
              <div className="space-y-1.5">
                <div className="flex justify-between font-bold text-slate-300">
                  <span>N-Gram Repetition Frequency</span>
                  <span className={`font-mono ${run.evaluation.repetitionScore > 40 ? 'text-red-400' : 'text-purple-400'}`}>
                    {run.evaluation.repetitionScore}%
                  </span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-900">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      run.evaluation.repetitionScore > 40
                        ? 'bg-gradient-to-r from-red-500 to-orange-500'
                        : 'bg-gradient-to-r from-indigo-500 to-purple-600'
                    }`}
                    style={{ width: `${run.evaluation.repetitionScore}%` }}
                  ></div>
                </div>
                <p className="text-[10px] text-slate-500 leading-normal">
                  {run.evaluation.repetitionScore > 40
                    ? 'High repetitiveness detected. If the model is looping, raise Frequency Penalty or lower Temperature.'
                    : 'Low repetition rates. The sentence construction flows naturally and avoids cycles.'}
                </p>
              </div>

              {/* Readability Meter */}
              <div className="space-y-1.5 p-3 rounded-lg bg-slate-950/65 border border-slate-900">
                <div className="flex items-center space-x-2 text-indigo-400 font-bold uppercase tracking-wider text-[10px]">
                  <HelpCircle className="h-3.5 w-3.5" />
                  <span>Automated Readability Index</span>
                </div>
                <p className="font-bold text-slate-200 text-xs mt-1">{run.evaluation.readabilityLabel}</p>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Calculates accessibility based on characters per word and words per sentence. Higher grades denote complex technical/academic prose.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Metadata Details Dashboard Footer */}
        <div className="grid grid-cols-3 gap-2.5 pt-3.5 border-t border-white/5 text-center text-slate-500">
          <div className="space-y-1 bg-slate-900/10 p-2 rounded-lg border border-white/2">
            <div className="flex items-center justify-center space-x-1 text-[9px] font-bold">
              <Clock className="h-3.5 w-3.5 text-indigo-400/80" />
              <span className="uppercase tracking-wider">Latency</span>
            </div>
            <p className="text-xs font-bold text-slate-300 font-mono">
              {run.response.latencyMs} <span className="text-[9px] text-slate-500 font-normal">ms</span>
            </p>
          </div>

          <div className="space-y-1 bg-slate-900/10 p-2 rounded-lg border border-white/2">
            <div className="flex items-center justify-center space-x-1 text-[9px] font-bold">
              <Star className="h-3.5 w-3.5 text-purple-400/85" />
              <span className="uppercase tracking-wider">Tokens</span>
            </div>
            <p className="text-xs font-bold text-slate-300 font-mono">
              {run.response.usage.totalTokens}{' '}
              <span className="text-[8px] text-slate-500 font-normal uppercase">
                ({run.response.usage.inputTokens} / {run.response.usage.outputTokens})
              </span>
            </p>
          </div>

          <div className="space-y-1 bg-slate-900/10 p-2 rounded-lg border border-white/2">
            <div className="flex items-center justify-center space-x-1 text-[9px] font-bold">
              <DollarSign className="h-3.5 w-3.5 text-fuchsia-400/90" />
              <span className="uppercase tracking-wider">Est. Cost</span>
            </div>
            <p className="text-xs font-bold text-slate-300 font-mono">
              {run.response.costEstimate !== undefined && run.response.costEstimate > 0 ? (
                `$${run.response.costEstimate.toFixed(5)}`
              ) : (
                <span className="text-[10px] text-indigo-400 font-semibold font-sans">Free Sim</span>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
