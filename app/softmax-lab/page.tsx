'use client';

import React, { useState, useEffect } from 'react';
import { Cpu, Plus, Trash2, HelpCircle, Sparkles, RefreshCw, Dice5, Loader } from 'lucide-react';
import { softmax } from '../../lib/softmax';
import SoftmaxChart from '../../components/labs/SoftmaxChart';

interface TokenItem {
  token: string;
  logit: number;
}

export default function SoftmaxLabPage() {
  const [tokens, setTokens] = useState<TokenItem[]>([
    { token: 'blue', logit: 5.0 },
    { token: 'clear', logit: 3.0 },
    { token: 'dark', logit: 1.0 },
    { token: 'bright', logit: 0.0 },
  ]);

  const [temperature, setTemperature] = useState(0.7);
  const [newToken, setNewToken] = useState('');
  const [newLogit, setNewLogit] = useState(2.0);
  
  // Sampling simulation states
  const [isSampling, setIsSampling] = useState(false);
  const [sampledToken, setSampledToken] = useState<string | null>(null);
  const [randomRoll, setRandomRoll] = useState<number | null>(null);

  // Softmax results
  const [rawProbabilities, setRawProbabilities] = useState<number[]>([]);
  const [tempProbabilities, setTempProbabilities] = useState<number[]>([]);

  // Recalculate softmax probabilities whenever tokens or temperature change
  useEffect(() => {
    const logits = tokens.map((t) => t.logit);
    setRawProbabilities(softmax(logits, 1.0));
    setTempProbabilities(softmax(logits, temperature));
    // Clear last sampled token when logits scale change to prevent sync lag
    setSampledToken(null);
    setRandomRoll(null);
  }, [tokens, temperature]);

  const handleAddToken = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newToken.trim()) return;
    setTokens([...tokens, { token: newToken.trim().toLowerCase(), logit: Number(newLogit) }]);
    setNewToken('');
    setNewLogit(2.0);
  };

  const handleDeleteToken = (index: number) => {
    if (tokens.length <= 2) {
      alert('You must keep at least 2 tokens to simulate a valid probability distribution.');
      return;
    }
    const updated = tokens.filter((_, i) => i !== index);
    setTokens(updated);
  };

  const handleUpdateLogit = (index: number, val: number) => {
    const updated = [...tokens];
    updated[index].logit = Number(val);
    setTokens(updated);
  };

  const handleResetDefaults = () => {
    setTokens([
      { token: 'blue', logit: 5.0 },
      { token: 'clear', logit: 3.0 },
      { token: 'dark', logit: 1.0 },
      { token: 'bright', logit: 0.0 },
    ]);
    setTemperature(0.7);
    setSampledToken(null);
    setRandomRoll(null);
  };

  const handleSampleToken = () => {
    if (tokens.length === 0 || tempProbabilities.length === 0) return;
    
    setIsSampling(true);
    setSampledToken(null);
    setRandomRoll(null);

    // Simulate sampling spin effect for 600ms
    setTimeout(() => {
      const roll = Math.random();
      setRandomRoll(roll);
      
      let runningSum = 0;
      let selected: string | null = null;
      
      for (let i = 0; i < tokens.length; i++) {
        runningSum += tempProbabilities[i];
        if (roll <= runningSum) {
          selected = tokens[i].token;
          break;
        }
      }

      // Fallback
      if (!selected) selected = tokens[0].token;

      setSampledToken(selected);
      setIsSampling(false);
    }, 600);
  };

  // Compile Recharts data format
  const chartData = tokens.map((t, index) => ({
    name: t.token,
    logit: t.logit,
    rawProbability: Number((rawProbabilities[index] * 100).toFixed(1)),
    tempProbability: Number((tempProbabilities[index] * 100).toFixed(1)),
  }));

  // Contextual Temperature Explanations
  const getTemperatureExplanation = () => {
    if (temperature < 0.3) {
      return {
        title: 'Argmax Behavior ( deterministic )',
        style: 'text-indigo-400 border-indigo-500/10 bg-indigo-500/2',
        desc: 'At low temperatures (< 0.3), the logit gaps are mathematically magnified. The token with the highest score dominates almost 100% of the probability, completely starving lower-ranked tokens. Sampling is factual, focused, and predictable.',
      };
    } else if (temperature >= 0.3 && temperature <= 0.95) {
      return {
        title: 'Balanced Sampling ( production standard )',
        style: 'text-green-400 border-green-500/10 bg-green-500/2',
        desc: 'At standard temperatures (0.3 - 0.9), the probability distribution is balanced. The highest logit tokens are strongly favored, but underdogs maintain a reasonable fighting chance, allowing natural linguistic variation.',
      };
    } else {
      return {
        title: 'High Entropy Chaos ( high creativity )',
        style: 'text-fuchsia-400 border-fuchsia-500/10 bg-fuchsia-500/2',
        desc: 'At high temperatures (> 0.95), scaled logits flatten. The probability distribution spreads out, turning into an approximately uniform spread. Lower-scoring tokens receive massive boosts, driving creativity but raising spelling typo risks.',
      };
    }
  };

  const explanation = getTemperatureExplanation();

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header and Controls reset */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-transparent p-6 rounded-2xl border border-white/5 shadow-md">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-white flex items-center space-x-2 tracking-tight">
            <Cpu className="h-5 w-5 text-indigo-400" />
            <span>Softmax & Temperature Laboratory</span>
          </h2>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            See the math behind the sampling! Type custom token scores, slide the temperature dial, and instantly watch how probability curves flatten or sharpen before final token selection.
          </p>
        </div>

        <button
          onClick={handleResetDefaults}
          className="flex items-center space-x-1.5 px-4.5 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-all cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Reset Lab</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Logits Editor and Inputs */}
        <div className="col-span-1 lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-5 shadow-xl">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider pb-3 border-b border-white/5 flex justify-between items-center">
              <span>🎛️ Logit Score Simulator</span>
              <span className="text-[10px] text-slate-500 font-semibold">{tokens.length} Active Vocabulary Tokens</span>
            </h3>

            {/* Live Logits Editor Table */}
            <div className="space-y-2">
              <div className="grid grid-cols-12 gap-2 text-[9px] font-bold text-slate-500 uppercase tracking-wider px-2">
                <span className="col-span-5">Token Name</span>
                <span className="col-span-3 text-center">Logit Value</span>
                <span className="col-span-2 text-center">Original P</span>
                <span className="col-span-2 text-center">Adjusted P</span>
              </div>

              <div className="space-y-1.5 max-h-[250px] overflow-y-auto pr-1">
                {tokens.map((item, index) => {
                  const isSampled = sampledToken === item.token;
                  
                  return (
                    <div
                      key={item.token}
                      className={`grid grid-cols-12 gap-2 items-center p-1.5 rounded-lg border transition-all ${
                        isSampled
                          ? 'bg-indigo-500/10 border-indigo-500/30 shadow-md shadow-indigo-500/5 ring-1 ring-indigo-500/20'
                          : 'bg-slate-950/45 border-slate-900'
                      }`}
                    >
                      {/* Token string input */}
                      <span className="col-span-5 text-xs text-slate-300 font-bold px-2 truncate">
                        "{item.token}"
                      </span>

                      {/* Logit Number input */}
                      <div className="col-span-3 flex justify-center">
                        <input
                          type="number"
                          step="0.5"
                          value={item.logit}
                          onChange={(e) => handleUpdateLogit(index, parseFloat(e.target.value) || 0)}
                          className="w-16 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-semibold font-mono rounded px-1.5 py-1 text-center focus:border-indigo-500 outline-none"
                        />
                      </div>

                      {/* Original probability */}
                      <span className="col-span-2 text-[10px] font-mono text-center font-bold text-indigo-400">
                        {rawProbabilities[index] !== undefined ? `${(rawProbabilities[index] * 100).toFixed(0)}%` : '0%'}
                      </span>

                      {/* Adjusted probability */}
                      <span className="col-span-2 text-[10px] font-mono text-center font-bold text-fuchsia-400">
                        {tempProbabilities[index] !== undefined ? `${(tempProbabilities[index] * 100).toFixed(0)}%` : '0%'}
                      </span>

                      {/* Remove Token Row */}
                      <button
                        onClick={() => handleDeleteToken(index)}
                        className="absolute right-2 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 p-0.5 rounded cursor-pointer"
                        title="Delete token"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Row Adder */}
            <form onSubmit={handleAddToken} className="grid grid-cols-12 gap-2 pt-3 border-t border-white/5 items-end">
              <div className="col-span-6 space-y-1">
                <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest px-0.5">New Token</label>
                <input
                  type="text"
                  placeholder="e.g. bright"
                  value={newToken}
                  onChange={(e) => setNewToken(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-900 text-slate-300 text-xs rounded-lg px-2.5 py-2 focus:border-indigo-500 outline-none placeholder:text-slate-800 font-semibold"
                />
              </div>

              <div className="col-span-3 space-y-1">
                <label className="text-[9px] font-bold text-slate-500 uppercase tracking-widest px-0.5">Logit</label>
                <input
                  type="number"
                  step="0.5"
                  value={newLogit}
                  onChange={(e) => setNewLogit(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-900 text-slate-300 text-xs rounded-lg px-2 py-2 focus:border-indigo-500 outline-none text-center font-mono font-semibold"
                />
              </div>

              <button
                type="submit"
                className="col-span-3 flex items-center justify-center space-x-1 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-lg transition-colors cursor-pointer h-[34px] shadow-md shadow-indigo-600/10"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Visual Charts and Sampling Simulator */}
        <div className="col-span-1 lg:col-span-7 space-y-6">
          <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-5 shadow-xl">
            {/* Temperature Slider & Legend Headers */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-white/5">
              <div className="space-y-1.5 flex-1 max-w-sm">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-300 flex items-center space-x-1.5">
                    <span>Active Temperature</span>
                    <span title="Tune temperature to see the probability bars flatten or sharpen." className="cursor-help">
                    <HelpCircle className="h-3 w-3 text-slate-600" />
                  </span>
                  </span>
                  <span className="font-mono text-indigo-400 font-bold px-2 py-0.5 bg-indigo-500/10 rounded-md">
                    {temperature.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="2.0"
                  step="0.05"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  onClick={handleSampleToken}
                  disabled={isSampling || tokens.length === 0}
                  className="flex items-center space-x-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md shadow-fuchsia-600/15 hover:shadow-fuchsia-600/25 cursor-pointer w-full sm:w-auto justify-center"
                >
                  {isSampling ? (
                    <>
                      <Loader className="h-3.5 w-3.5 animate-spin" />
                      <span>Rolling weighted die...</span>
                    </>
                  ) : (
                    <>
                      <Dice5 className="h-3.5 w-3.5 text-white" />
                      <span>Sample Next Token</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Render Softmax charts */}
            <SoftmaxChart data={chartData} temperature={temperature} />

            {/* Row displays explaining Sampling result and math */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Contextual description block */}
              <div className={`p-4 rounded-xl border flex flex-col justify-between space-y-2 text-left ${explanation.style}`}>
                <h4 className="text-xs font-bold flex items-center space-x-1.5 uppercase tracking-wide">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>{explanation.title}</span>
                </h4>
                <p className="text-[10px] text-slate-400 leading-normal flex-1">
                  {explanation.desc}
                </p>
              </div>

              {/* Sample output displaying block */}
              <div className="glass-card p-4 bg-[#0a1122]/40 border border-white/5 flex flex-col justify-center items-center text-center space-y-2 min-h-[90px]">
                {sampledToken ? (
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Selected Token (Sampled)</p>
                    <p className="text-base font-extrabold text-indigo-400 font-sans uppercase animate-pulse border border-indigo-500/20 px-4 py-1.5 rounded-lg bg-indigo-500/5 shadow-inner">
                      "{sampledToken}"
                    </p>
                    {randomRoll !== null && (
                      <p className="text-[8px] text-slate-500 font-mono font-medium">
                        Roll: {randomRoll.toFixed(4)} (Interval probability match)
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1 text-slate-500">
                    <Dice5 className="h-5 w-5 mx-auto opacity-30 animate-bounce" />
                    <p className="text-[9px] font-bold uppercase tracking-widest leading-normal">Ready to Sample</p>
                    <p className="text-[8px] max-w-[160px] mx-auto text-slate-600">
                      Click the **"Sample Next Token"** button to simulate random selection weighted by adjusted probability.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
