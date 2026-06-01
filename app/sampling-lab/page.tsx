'use client';

import React, { useState, useEffect } from 'react';
import { Layers, HelpCircle, ChevronRight, ChevronLeft, RefreshCw, Dice5, Check, X, ArrowDown } from 'lucide-react';
import { runSamplingPipeline, TokenInput, PipelineTrace, PipelineToken } from '../../lib/sampling';

export default function SamplingLabPage() {
  const [tokensData, setTokensData] = useState<TokenInput[]>([
    { token: 'blue', logit: 5.0 },
    { token: 'clear', logit: 3.0 },
    { token: 'dark', logit: 1.5 },
    { token: 'bright', logit: 0.8 },
    { token: 'strange', logit: 0.3 },
    { token: 'red', logit: -0.5 },
  ]);

  const [temperature, setTemperature] = useState(0.7);
  const [topK, setTopK] = useState(3);
  const [topP, setTopP] = useState(0.8);
  const [activeStep, setActiveStep] = useState(1);
  
  // Pipeline trace results
  const [trace, setTrace] = useState<PipelineTrace | null>(null);
  const [isSampling, setIsSampling] = useState(false);
  const [sampledToken, setSampledToken] = useState<string | null>(null);

  useEffect(() => {
    runPipeline();
  }, [tokensData, temperature, topK, topP]);

  const runPipeline = () => {
    const res = runSamplingPipeline(tokensData, temperature, topK, topP);
    setTrace(res);
  };

  const handleNextStep = () => {
    if (activeStep < 6) setActiveStep(activeStep + 1);
  };

  const handlePrevStep = () => {
    if (activeStep > 1) setActiveStep(activeStep - 1);
  };

  const handleResetDefaults = () => {
    setTokensData([
      { token: 'blue', logit: 5.0 },
      { token: 'clear', logit: 3.0 },
      { token: 'dark', logit: 1.5 },
      { token: 'bright', logit: 0.8 },
      { token: 'strange', logit: 0.3 },
      { token: 'red', logit: -0.5 },
    ]);
    setTemperature(0.7);
    setTopK(3);
    setTopP(0.8);
    setActiveStep(1);
    setSampledToken(null);
  };

  const triggerSample = () => {
    setIsSampling(true);
    setSampledToken(null);
    
    // Simulate spin selection animation
    setTimeout(() => {
      if (trace && trace.selectedToken) {
        setSampledToken(trace.selectedToken);
      }
      setIsSampling(false);
    }, 600);
  };

  const steps = [
    { num: 1, name: 'Raw Logits', desc: 'Raw neural network output scores.' },
    { num: 2, name: 'Softmax', desc: 'Normalized base probabilities.' },
    { num: 3, name: 'Temperature', desc: 'Adjusted vocabulary scale.' },
    { num: 4, name: 'Top-K Filter', desc: 'Fixed rank vocabulary cap.' },
    { num: 5, name: 'Top-P Filter', desc: 'Dynamic cumulative cutoff.' },
    { num: 6, name: 'Sampling', desc: 'Final weighted token choice.' },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-transparent p-6 rounded-2xl border border-white/5 shadow-md">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-white flex items-center space-x-2 tracking-tight">
            <Layers className="h-5 w-5 text-indigo-400" />
            <span>Token Sampling Pipeline Visualizer</span>
          </h2>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            Master the mathematics of LLM token selection! Move through the step-by-step visual stepper to see how temperature, Top-K, and Top-P act sequentially on the vocabulary before a token is generated.
          </p>
        </div>

        <button
          onClick={handleResetDefaults}
          className="flex items-center space-x-1.5 px-4.5 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:text-white bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-all cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Reset Pipeline</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Side: Pipeline Stepper and Visualization Controls */}
        <div className="col-span-1 lg:col-span-4 space-y-6">
          <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-6 shadow-xl h-full flex flex-col justify-between">
            <div className="space-y-5">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider pb-3 border-b border-white/5 flex items-center space-x-2">
                <Layers className="h-4.5 w-4.5 text-indigo-400" />
                <span>Pipeline Tuning Dial</span>
              </h3>

              {/* Sliders for active pipeline filters */}
              <div className="space-y-5">
                {/* Temperature */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300">Temperature (T)</span>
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

                {/* Top-K Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300">Top-K Cutoff</span>
                    <span className="font-mono text-indigo-400 font-bold px-2 py-0.5 bg-indigo-500/10 rounded-md">
                      {topK}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="6"
                    step="1"
                    value={topK}
                    onChange={(e) => setTopK(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                  <div className="flex justify-between text-[9px] font-semibold text-slate-500 uppercase tracking-widest px-0.5">
                    <span>Keep 1 (Argmax)</span>
                    <span>Keep 3</span>
                    <span>Keep 6 (Full)</span>
                  </div>
                </div>

                {/* Top-P Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-300">Top-P (Nucleus Threshold)</span>
                    <span className="font-mono text-indigo-400 font-bold px-2 py-0.5 bg-indigo-500/10 rounded-md">
                      {topP.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={topP}
                    onChange={(e) => setTopP(parseFloat(e.target.value))}
                    className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                  />
                  <div className="flex justify-between text-[9px] font-semibold text-slate-500 uppercase tracking-widest px-0.5">
                    <span>Ice (0.1)</span>
                    <span>Balanced (0.8)</span>
                    <span>Open (1.0)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated selected token card */}
            <div className="border-t border-white/5 pt-4 space-y-3 bg-[#020617]/30 rounded-lg p-3 border border-dashed border-white/5 mt-4">
              <button
                onClick={triggerSample}
                disabled={isSampling}
                className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 transition-all shadow-md cursor-pointer"
              >
                <Dice5 className="h-4 w-4 animate-pulse" />
                <span>{isSampling ? 'Executing Sampling...' : 'Execute Sampling'}</span>
              </button>

              <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-900 flex flex-col justify-center items-center text-center min-h-[70px]">
                {sampledToken ? (
                  <div>
                    <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Chosen Next Token</p>
                    <p className="text-sm font-extrabold text-indigo-400 font-sans uppercase animate-pulse mt-0.5">
                      "{sampledToken}"
                    </p>
                  </div>
                ) : (
                  <p className="text-[9px] text-slate-500 font-semibold leading-normal max-w-[180px]">
                    Click **"Execute Sampling"** to run a dynamic roll on the finalized pipeline distribution!
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Step-by-Step Visualization board */}
        <div className="col-span-1 lg:col-span-8 space-y-6">
          <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-6 shadow-xl">
            {/* Horizontal Stepper Panel */}
            <div className="grid grid-cols-6 gap-1 relative pb-3 border-b border-white/5">
              {steps.map((s) => (
                <button
                  key={s.num}
                  onClick={() => setActiveStep(s.num)}
                  className={`flex flex-col items-center justify-center p-2 rounded-lg transition-all cursor-pointer ${
                    activeStep === s.num
                      ? 'bg-indigo-600/15 border border-indigo-500/25 text-white shadow-inner'
                      : 'text-slate-500 hover:text-slate-300 border border-transparent'
                  }`}
                >
                  <span className={`h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold mb-1 transition-all ${
                    activeStep === s.num
                      ? 'bg-indigo-500 text-white shadow shadow-indigo-500/20'
                      : 'bg-slate-900 text-slate-600'
                  }`}>
                    {s.num}
                  </span>
                  <span className="text-[8px] font-bold uppercase tracking-wider text-center hidden sm:inline">
                    {s.name.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>

            {/* Stepper Active Step Detail Description Box */}
            <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-900 space-y-1.5 text-left">
              <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-widest flex items-center space-x-1.5">
                <span>Step {activeStep}: {steps[activeStep - 1].name}</span>
              </h4>
              <p className="text-[10px] text-slate-400 leading-relaxed font-semibold">
                {steps[activeStep - 1].desc} 
                {activeStep === 1 && ' These represent raw, unscaled outputs of the model before conversion.'}
                {activeStep === 2 && ' Raw logits converted to percentages (T = 1.0) summing exactly to 100%.'}
                {activeStep === 3 && ` divided logits by temperature (${temperature.toFixed(2)}) before Softmax. Flattens or sharpens vocabulary curves.`}
                {activeStep === 4 && ` Pruning all tokens ranked outside the Top-K cutoff (${topK}).`}
                {activeStep === 5 && ` Dynamic Nucleus cumulative filter (keeps smallest set whose probabilities sum >= ${topP}).`}
                {activeStep === 6 && ' Kept probabilities normalized to sum to 100%, and weighted random chosen token is selected.'}
              </p>
            </div>

            {/* Interactive Dynamic Steps Table */}
            <div className="space-y-2">
              <div className="grid grid-cols-12 gap-2 text-[9px] font-bold text-slate-500 uppercase tracking-wider px-2.5">
                <span className="col-span-3">Token</span>
                <span className="col-span-2 text-center">Value / State</span>
                <span className="col-span-5 text-center">Probability Distribution Graph</span>
                <span className="col-span-2 text-center">Filter State</span>
              </div>

              <div className="space-y-1.5">
                {trace &&
                  trace.tokens.map((t) => {
                    let displayVal = '';
                    let percentVal = 0;
                    let isKept = true;
                    let displayStatus = 'active';

                    // Compute values based on the active step
                    if (activeStep === 1) {
                      displayVal = `${t.logit.toFixed(1)}`;
                      percentVal = (t.rawProbability * 100);
                    } else if (activeStep === 2) {
                      displayVal = `${(t.rawProbability * 100).toFixed(1)}%`;
                      percentVal = (t.rawProbability * 100);
                    } else if (activeStep === 3) {
                      displayVal = `${(t.tempProbability * 100).toFixed(1)}%`;
                      percentVal = (t.tempProbability * 100);
                    } else if (activeStep === 4) {
                      displayVal = t.topKKept ? 'Kept' : 'Filtered';
                      percentVal = (t.tempProbability * 100);
                      isKept = t.topKKept;
                      displayStatus = t.topKKept ? 'active' : 'k-filtered';
                    } else if (activeStep === 5) {
                      displayVal = `${(t.cumulativeProbability * 100).toFixed(0)}%`;
                      percentVal = (t.tempProbability * 100);
                      isKept = t.topKKept && t.topPKept;
                      displayStatus = isKept ? 'active' : t.topKKept ? 'p-filtered' : 'k-filtered';
                    } else {
                      displayVal = `${(t.finalProbability * 100).toFixed(1)}%`;
                      percentVal = (t.finalProbability * 100);
                      isKept = t.topKKept && t.topPKept;
                      displayStatus = isKept ? 'active' : 'k-filtered';
                    }

                    const isSampled = sampledToken === t.token && activeStep === 6;

                    return (
                      <div
                        key={t.token}
                        className={`grid grid-cols-12 gap-2 items-center p-2.5 rounded-lg border transition-all ${
                          isSampled
                            ? 'bg-indigo-500/10 border-indigo-500/35 ring-1 ring-indigo-500/20 shadow-md shadow-indigo-500/5'
                            : isKept
                            ? 'bg-slate-950/45 border-slate-900'
                            : 'bg-slate-950/10 border-transparent opacity-25'
                        }`}
                      >
                        {/* Token name */}
                        <span className="col-span-3 text-xs font-bold text-slate-300 pl-1 font-mono">
                          "{t.token}"
                          {activeStep === 5 && t.topKKept && (
                            <span className="block text-[8px] text-slate-500 font-semibold uppercase mt-0.5">
                              Rank {t.topKRank} • Cum: {(t.cumulativeProbability * 100).toFixed(0)}%
                            </span>
                          )}
                        </span>

                        {/* Numerical value */}
                        <span className="col-span-2 text-center text-[10px] font-bold font-mono text-indigo-400">
                          {displayVal}
                        </span>

                        {/* Visual graph progress bar */}
                        <div className="col-span-5 flex items-center pr-2">
                          <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-white/2">
                            <div
                              className={`h-2 rounded-full transition-all duration-300 ${
                                activeStep === 5 && t.cumulativeProbability <= topP
                                  ? 'bg-indigo-500'
                                  : activeStep === 5 && t.topPKept
                                  ? 'bg-indigo-400' /* this is the boundary token */
                                  : 'bg-gradient-to-r from-indigo-500 to-purple-500'
                              }`}
                              style={{ width: `${Math.max(percentVal, 1.5)}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Keep / Filtered status badge */}
                        <div className="col-span-2 flex justify-center text-[9px] font-bold uppercase tracking-wider">
                          {displayStatus === 'active' ? (
                            <span className="px-2 py-0.5 rounded bg-green-500/10 border border-green-500/10 text-green-400 flex items-center space-x-0.5">
                              <Check className="h-2.5 w-2.5" />
                              <span>Kept</span>
                            </span>
                          ) : displayStatus === 'p-filtered' ? (
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/10 text-amber-400 flex items-center space-x-0.5">
                              <X className="h-2.5 w-2.5" />
                              <span>Top-P</span>
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-red-500/10 border border-red-500/10 text-red-400 flex items-center space-x-0.5">
                              <X className="h-2.5 w-2.5" />
                              <span>Top-K</span>
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Stepper control buttons */}
            <div className="flex justify-between items-center pt-4 border-t border-white/5">
              <button
                onClick={handlePrevStep}
                disabled={activeStep === 1}
                className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Prev Step</span>
              </button>

              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                Step {activeStep} of 6
              </span>

              <button
                onClick={handleNextStep}
                disabled={activeStep === 6}
                className="flex items-center space-x-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                <span>Next Step</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
