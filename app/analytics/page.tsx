'use client';

import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  Legend
} from 'recharts';
import {
  TrendingUp,
  Clock,
  DollarSign,
  Cpu,
  Star,
  Layers,
  ChevronRight,
  Search,
  Trash2,
  AlertCircle,
  HelpCircle,
  FileText
} from 'lucide-react';
import Link from 'next/link';
import { GenerationRun } from '../../types/generation';
import { getRuns, deleteRun, clearAllRuns } from '../../lib/storage';

export default function AnalyticsPage() {
  const [runs, setRuns] = useState<GenerationRun[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadRuns();
  }, []);

  const loadRuns = () => {
    if (typeof window !== 'undefined') {
      setRuns(getRuns());
    }
  };

  const handleDeleteRun = (id: string) => {
    if (confirm('Are you sure you want to delete this run from history?')) {
      deleteRun(id);
      loadRuns();
    }
  };

  const handleClearHistory = () => {
    if (confirm('Are you sure you want to clear ALL generation history? This cannot be undone.')) {
      clearAllRuns();
      loadRuns();
    }
  };

  // Compute aggregate statistics
  const totalRuns = runs.length;
  const totalTokens = runs.reduce((sum, r) => sum + (r.response.usage?.totalTokens || 0), 0);
  const totalCost = runs.reduce((sum, r) => sum + (r.response.costEstimate || 0), 0);
  
  const avgLatency = totalRuns > 0
    ? Math.round(runs.reduce((sum, r) => sum + r.response.latencyMs, 0) / totalRuns)
    : 0;

  const avgDiversity = totalRuns > 0 && runs.some(r => r.evaluation)
    ? Math.round(runs.reduce((sum, r) => sum + (r.evaluation?.diversityScore || 0), 0) / runs.filter(r => r.evaluation).length)
    : 0;

  const avgRepetition = totalRuns > 0 && runs.some(r => r.evaluation)
    ? Math.round(runs.reduce((sum, r) => sum + (r.evaluation?.repetitionScore || 0), 0) / runs.filter(r => r.evaluation).length)
    : 0;

  // Chart Data 1: Timeline of Latency and Cost
  const timelineData = [...runs]
    .reverse()
    .map((run, idx) => ({
      name: `Run ${idx + 1}`,
      latency: run.response.latencyMs,
      cost: run.response.costEstimate || 0,
      tokens: run.response.usage?.totalTokens || 0,
      model: run.model
    }));

  // Chart Data 2: Model Distribution & Latency
  const modelStats = runs.reduce((acc: { [key: string]: { count: number, latencySum: number } }, run) => {
    if (!acc[run.model]) {
      acc[run.model] = { count: 0, latencySum: 0 };
    }
    acc[run.model].count += 1;
    acc[run.model].latencySum += run.response.latencyMs;
    return acc;
  }, {});

  const modelChartData = Object.entries(modelStats).map(([model, stat]) => ({
    name: model.replace('gemini-', 'Gemini ').replace('gpt-', 'GPT-').replace('-mini', ' Mini').substring(0, 15),
    runs: stat.count,
    avgLatency: Math.round(stat.latencySum / stat.count)
  }));

  // Filtered runs for audited table list
  const filteredRuns = runs.filter(r => 
    r.prompt.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.response.output.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.model.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-transparent p-6 rounded-2xl border border-white/5 shadow-md">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-white flex items-center space-x-2 tracking-tight">
            <TrendingUp className="h-5 w-5 text-indigo-400" />
            <span>Developer Analytics & Linguistics Hub</span>
          </h2>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            Audit LLM cost models, response times, and semantic evaluations. Understand vocabulary richness, loops detection, and readability complexities.
          </p>
        </div>

        {runs.length > 0 && (
          <button
            onClick={handleClearHistory}
            className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 bg-red-950/20 hover:bg-red-950/30 border border-red-900/20 transition-all cursor-pointer shadow-md"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Wipe Run Database</span>
          </button>
        )}
      </div>

      {runs.length > 0 ? (
        <div className="space-y-8">
          {/* Key Metric Aggregate Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-panel p-5 bg-[#0b1528]/50 border border-white/5 shadow-lg flex items-center space-x-4">
              <div className="p-3 rounded-lg bg-indigo-500/10 text-indigo-400">
                <Layers className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Total Runs</p>
                <p className="text-xl font-black text-white font-mono mt-0.5">{totalRuns}</p>
              </div>
            </div>

            <div className="glass-panel p-5 bg-[#0b1528]/50 border border-white/5 shadow-lg flex items-center space-x-4">
              <div className="p-3 rounded-lg bg-purple-500/10 text-purple-400">
                <Clock className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Avg Latency</p>
                <p className="text-xl font-black text-white font-mono mt-0.5">{avgLatency} <span className="text-xs font-medium text-slate-500">ms</span></p>
              </div>
            </div>

            <div className="glass-panel p-5 bg-[#0b1528]/50 border border-white/5 shadow-lg flex items-center space-x-4">
              <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-400">
                <DollarSign className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Accrued Costs</p>
                <p className="text-xl font-black text-white font-mono mt-0.5">
                  {totalCost > 0 ? `$${totalCost.toFixed(4)}` : <span className="text-xs text-slate-500">Free Simulator</span>}
                </p>
              </div>
            </div>

            <div className="glass-panel p-5 bg-[#0b1528]/50 border border-white/5 shadow-lg flex items-center space-x-4">
              <div className="p-3 rounded-lg bg-fuchsia-500/10 text-fuchsia-400">
                <Star className="h-5 w-5" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Avg Diversity</p>
                <p className="text-xl font-black text-white font-mono mt-0.5">{avgDiversity || 100}%</p>
              </div>
            </div>
          </div>

          {/* Visual charts display panel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Chart A: Latency & Cost Timeline */}
            <div className="glass-panel p-5 bg-[#070f1e]/85 border border-white/5 shadow-xl space-y-4 text-left">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Performance Timeline</h3>
                <p className="text-[10px] text-slate-400">Track API speeds and word sizes over consecutive generation logs.</p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={9} fontStyle="italic" />
                    <YAxis stroke="#64748b" fontSize={9} label={{ value: 'Latency (ms)', angle: -90, position: 'insideLeft', offset: 10, fill: '#64748b', fontSize: 9 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#091122', borderColor: '#1e293b', borderRadius: '8px', fontSize: '11px', color: '#f8fafc' }} />
                    <Area type="monotone" dataKey="latency" name="Latency" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorLatency)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart B: Model Breakdown */}
            <div className="glass-panel p-5 bg-[#070f1e]/85 border border-white/5 shadow-xl space-y-4 text-left">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Model Speed Comparison</h3>
                <p className="text-[10px] text-slate-400">Mean generation latency per model provider.</p>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={modelChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.3} />
                    <XAxis dataKey="name" stroke="#64748b" fontSize={9} />
                    <YAxis stroke="#64748b" fontSize={9} label={{ value: 'Avg Latency (ms)', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 9 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#091122', borderColor: '#1e293b', borderRadius: '8px', fontSize: '11px', color: '#f8fafc' }} />
                    <Bar dataKey="avgLatency" name="Latency (ms)" fill="#a855f7" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Detailed Audit Table Panel */}
          <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 shadow-xl space-y-5 text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-white/5">
              <div>
                <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">Historical Quality Audit</h3>
                <p className="text-[10px] text-slate-400">Detailed overview of generated runs including linguistic evaluations.</p>
              </div>

              {/* Table search filter */}
              <div className="flex items-center space-x-2 bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 focus-within:border-indigo-500/80 transition-colors w-full sm:w-64">
                <Search className="h-3.5 w-3.5 text-slate-600" />
                <input
                  type="text"
                  placeholder="Search logs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-700"
                />
              </div>
            </div>

            {filteredRuns.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-400 border-collapse divide-y divide-slate-900">
                  <thead>
                    <tr className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                      <th className="pb-3 px-3">Run Name</th>
                      <th className="pb-3">Model</th>
                      <th className="pb-3 text-center">Latency</th>
                      <th className="pb-3 text-center">Diversity</th>
                      <th className="pb-3 text-center">Repetition</th>
                      <th className="pb-3">ARI Grade</th>
                      <th className="pb-3 text-right pr-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {filteredRuns.map((run) => (
                      <tr key={run.id} className="hover:bg-slate-900/30 transition-colors group">
                        <td className="py-3.5 px-3 font-semibold text-slate-200 max-w-[180px] truncate">
                          {run.name || 'Experiment Run'}
                        </td>
                        <td className="py-3.5 font-mono text-[10px] text-indigo-400">
                          {run.model}
                        </td>
                        <td className="py-3.5 text-center font-mono">
                          {run.response.latencyMs}ms
                        </td>
                        <td className="py-3.5 text-center font-mono text-emerald-400 font-semibold">
                          {run.evaluation ? `${run.evaluation.diversityScore}%` : '100%'}
                        </td>
                        <td className="py-3.5 text-center font-mono">
                          {run.evaluation ? `${run.evaluation.repetitionScore}%` : '0%'}
                        </td>
                        <td className="py-3.5">
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-900 border border-slate-800 text-slate-300">
                            {run.evaluation ? run.evaluation.readabilityLabel.split(':')[0] : 'Basic'}
                          </span>
                        </td>
                        <td className="py-3.5 text-right pr-3">
                          <button
                            onClick={() => handleDeleteRun(run.id)}
                            className="p-1 rounded text-slate-650 hover:text-red-400 hover:bg-slate-900 transition-colors cursor-pointer"
                            title="Delete run from database"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-500">
                No runs match your current query filter.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="glass-panel p-16 bg-[#0c1527]/25 border border-white/5 border-dashed rounded-3xl flex flex-col items-center justify-center space-y-4 max-w-xl mx-auto shadow-xl">
          <div className="p-4 bg-slate-900 rounded-full text-indigo-400">
            <Layers className="h-8 w-8" />
          </div>
          <div className="space-y-1 text-center">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-widest">Database is Empty</h3>
            <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
              You have not performed any experiments yet. Open the **Playground**, adjust settings, and run a prompt to collect analytical charts.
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
  );
}
