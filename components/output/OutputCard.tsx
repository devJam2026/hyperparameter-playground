'use client';

import React, { useState } from 'react';
import { Copy, Check, Star, Trash2, Calendar, Clock, DollarSign, Tag, Columns, Edit3, Download, FileJson } from 'lucide-react';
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

  return (
    <div className="glass-card p-6 bg-[#0c1527]/50 border border-white/5 shadow-lg relative group overflow-hidden">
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
                <button type="submit" className="text-[10px] bg-indigo-600 hover:bg-indigo-500 text-white rounded px-2 py-1">
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsRenaming(false)}
                  className="text-[10px] text-slate-400 hover:text-white"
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
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-slate-300 transition-opacity p-0.5"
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

        {/* Render Prompts collapsible details */}
        <div className="space-y-1 bg-slate-950/65 rounded-lg p-3 border border-slate-900">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Original Prompt</p>
          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
            {run.prompt}
          </p>
        </div>

        {/* Generated completions Output panel */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Model Completion</p>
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
                    <span>Copy Text</span>
                  </>
                )}
              </button>
            </div>
          </div>
          <div className="bg-slate-950/40 border border-slate-900 rounded-lg p-4 min-h-[100px] text-xs text-slate-200 leading-relaxed font-sans whitespace-pre-wrap selection:bg-indigo-500/30">
            {run.response.output}
          </div>
        </div>

        {/* Metadata Details Dashboard Footer */}
        <div className="grid grid-cols-3 gap-2.5 pt-3.5 border-t border-white/5 text-center text-slate-500">
          <div className="space-y-1 bg-slate-900/10 p-2 rounded-lg border border-white/2">
            <div className="flex items-center justify-center space-x-1 text-[10px] font-bold">
              <Clock className="h-3.5 w-3.5 text-indigo-400/80" />
              <span className="uppercase tracking-wider">Latency</span>
            </div>
            <p className="text-xs font-bold text-slate-300 font-mono">
              {run.response.latencyMs} <span className="text-[9px] text-slate-500 font-normal">ms</span>
            </p>
          </div>

          <div className="space-y-1 bg-slate-900/10 p-2 rounded-lg border border-white/2">
            <div className="flex items-center justify-center space-x-1 text-[10px] font-bold">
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
            <div className="flex items-center justify-center space-x-1 text-[10px] font-bold">
              <DollarSign className="h-3.5 w-3.5 text-fuchsia-400/90" />
              <span className="uppercase tracking-wider">Est. Cost</span>
            </div>
            <p className="text-xs font-bold text-slate-300 font-mono">
              {run.response.costEstimate !== undefined && run.response.costEstimate > 0 ? (
                `$${run.response.costEstimate.toFixed(5)}`
              ) : (
                <span className="text-[10px] text-indigo-400 font-semibold">Free Simulator</span>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
