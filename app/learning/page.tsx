'use client';

import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  GraduationCap,
  Sparkles,
  Terminal,
  HelpCircle,
  Coins,
  ChevronDown,
  ChevronUp,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Layers,
  Calculator,
  RefreshCw,
  Award
} from 'lucide-react';

export default function LearningPage() {
  const [activeTab, setActiveTab] = useState<'drill' | 'simulator' | 'tokenizer'>('drill');

  // Tab 1: Flashcard / Quiz Drills State
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [cardMastery, setCardMastery] = useState<Record<number, 'mastered' | 'review' | 'none'>>({});
  const [faqFilter, setFaqFilter] = useState<'all' | 'mastered' | 'review'>('all');

  // Load mastery states from localStorage to avoid hydration mismatch
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('hyperplayground_mastery');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setTimeout(() => {
            setCardMastery(parsed);
          }, 0);
        } catch {
          console.error('Failed to load card mastery from local storage:');
        }
      }
    }
  }, []);

  const saveMastery = (newMastery: Record<number, 'mastered' | 'review' | 'none'>) => {
    setCardMastery(newMastery);
    if (typeof window !== 'undefined') {
      localStorage.setItem('hyperplayground_mastery', JSON.stringify(newMastery));
    }
  };

  const faqItems = [
    {
      q: 'Why does Temperature divide logits BEFORE Softmax, and not after?',
      novice: 'Think of Temperature as a "creativity multiplier". If you adjust votes after the percent conversions are finished, you only scale the final percentages, but you cannot change which words are allowed to win or change the exponential gaps between high and low choices. Scaling logits before Softmax directly changes the logarithmic margins, allowing low-scoring words to acquire real exponential probabilities.',
      architect: 'Logits represent unnormalized log-odds. The Softmax function is $P(x_i) = e^{z_i} / \\sum e^{z_j}$. If we divided probabilities after Softmax, the ratio between candidate probabilities ($P(x_i)/P(x_j) = e^{z_i}/e^{z_j} = e^{z_i-z_j}$) remains mathematically constant. By scaling logits *before* Softmax, i.e., $z_i\' = z_i / T$, the relative probability ratio becomes $e^{(z_i - z_j) / T}$. When $T \\to 0$, differences stretch toward infinity, triggering Argmax. When $T \\to \\infty$, scaled differences converge to 0, forcing a maximum-entropy uniform distribution.',
      tag: 'Logit Exponents Math'
    },
    {
      q: 'How do Frequency and Presence penalties adjust raw logits mathematically?',
      novice: 'Imagine a tax inspector. Frequency Penalty taxes words based on exactly how many times you reuse them (reuse "amazing" 3 times, you pay 3x tax). Presence penalty is a flat topic tax: it does not care if you used a word once or ten times—it levies a flat static fee if it is present at all, pushing the model to explore new concepts.',
      architect: 'Penalties are subtracted directly from raw logits before Softmax: $z_i\' = z_i - (c_i \\times \\text{frequency}) - (u_i \\times \\text{presence})$. Where $c_i$ is the frequency count (the exact count of token $i$ in the generated sequence) and $u_i$ is the presence indicator ($1$ if $c_i > 0$, else $0$). Positive penalty values subtract positive bias, reducing selection probability. Negative values ($-2.0$ to $0.0$) add a rewards bias, actively reinforcing repetitions.',
      tag: 'Raw Logits Tuning'
    },
    {
      q: 'Why does a Temperature of T → 0 require numerical bounds protection?',
      novice: 'In school math, dividing anything by zero is forbidden and breaks the calculator. In computer programming, dividing logits by a temperature of $0.0$ creates a division-by-zero math error (resulting in "NaN" or "Infinity" crashes). To prevent this, software engines bypass the division altogether and pick the single biggest score directly.',
      architect: 'At $T = 0.0$, the expression $z_i / T$ is mathematically undefined (yielding $\\infty$ or $\\text{NaN}$). To maintain numerical stability, inference engines implement a safety boundary (typically $T < 0.01$). When triggered, the Softmax exponent calculations are bypassed. The engine executes a deterministic Argmax search: $i^* = \\arg\\max_i(z_i)$, assigning $P(x_{i^*}) = 1.0$ and $P(x_{j \\neq i^*}) = 0.0$ directly, yielding a stable one-hot distribution.',
      tag: 'Numerical Stability'
    },
    {
      q: 'Under what conditions does Top-P (Nucleus) filter better than Top-K in production?',
      novice: 'Top-K is like a rigid VIP list that only allows the top 10 words, regardless of voting margins. If the top word has 99% votes, Top-K still forces 9 low-probability "junk" words into the final pool. Top-P is a dynamic filter that adjusts the pool size: if one word is highly confident, it closes the pool immediately. If five words are close, it keeps the pool wide to include them all.',
      architect: 'Top-K restricts candidate tokens to a static size $K$, regardless of confidence distribution. In high-confidence context paths, a wide $K$ includes low-probability tail tokens, increasing hallucination risks. In flat-confidence contexts, a small $K$ clips viable tied candidates. Top-P Nucleus sampling solves this by dynamically resizing the candidate pool: it selects the minimal set of tokens whose cumulative probability sum $\\sum_{i=1}^m P(x_i) \\ge p$ after sorting descending. It crops the tail precisely based on cumulative confidence thresholds.',
      tag: 'Nucleus Pruning'
    },
    {
      q: 'What is the emergent impact of negative values in presence and frequency penalties?',
      novice: 'While positive penalties discourage word repetitions, negative penalties do the opposite! They reward the model for repeating words, which is useful for creative lyrics, stuttering characters, or forcing code engines to strictly reuse variable names declared in prompt headers.',
      architect: 'Applying negative penalty values (e.g. $-1.5$) adds positive offset biases to the logits of generated tokens: $z_i\' = z_i + (c_i \\times |\\text{penalty}|)$. This creates a compounding positive feedback loop, exponentially driving up the Softmax probability of generated tokens. While this leads to deterministic text loops in natural language, it is highly useful for copying strict code structures or repeating refrains in poetry.',
      tag: 'Creative Bias'
    },
    {
      q: 'Explain the conceptual difference between Tokenizer character-ratios in GPT vs Llama.',
      novice: 'Think of tokenizers as word-shredders that break words into smaller syllable numbers. OpenAI\'s GPT shredder has a smaller vocabulary block, taking about 4 characters to represent a token. Meta\'s Llama tokenizer has a larger vocabulary and handles spaces differently, averaging about 3.6 characters per token. Llama models therefore process more tokens for the exact same text block.',
      architect: 'Tokenizers map text strings to integer vocab arrays. OpenAI models use Byte-Pair Encoding (BPE) vocabularies (e.g., `cl100k_base`), yielding an average compression ratio of $\\sim 4.0$ characters per token. Meta\'s Llama relies on a custom SentencePiece tokenizer (vocab size $\\sim 32\\text{k}$ to $128\\text{k}$) which treats whitespace as a distinct sub-token, leading to a denser average ratio of $\\sim 3.6$ characters per token. This has direct implications on API context window consumption and cost modeling.',
      tag: 'Tokenizer Mechanics'
    },
    {
      q: 'How do Seed and deterministic sampling interact with multiple concurrent requests?',
      novice: 'Setting a seed is like using the same deck of cards shuffled in the exact same sequence. If you roll the dice with the same seed, you get the same result. But in a massive online server, multiple threads running at the same time can cause microscopic processing order differences, sometimes breaking perfect determinism.',
      architect: 'Determinism is secured by pinning a global pseudo-random number generator (PRNG) `seed` at the execution level, keeping probability vectors stable. However, in production-grade LLM architectures, complete determinism is difficult to maintain even with matching seeds. This is due to non-deterministic floating-point summation orders in parallel GPU thread scheduling (e.g., atomic operations in CUDA), which introduce tiny rounding variations ($10^{-7}$) that exponentiate through multi-layer decoders.',
      tag: 'Inference Determinism'
    }
  ];

  // Calculate readiness score
  const totalCount = faqItems.length;
  const masteredCount = Object.values(cardMastery).filter(v => v === 'mastered').length;
  const readinessScore = Math.round((masteredCount / totalCount) * 100);

  const filteredFaqs = faqItems.map((item, idx) => ({ ...item, idx })).filter(item => {
    const status = cardMastery[item.idx] || 'none';
    if (faqFilter === 'mastered') return status === 'mastered';
    if (faqFilter === 'review') return status === 'review';
    return true;
  });

  // Tab 2: Parameter Math Simulator State
  const [logits, setLogits] = useState<number[]>([6.0, 4.0, 2.5, 1.0]);
  const [simTemp, setSimTemp] = useState<number>(0.7);
  const [simTopK, setSimTopK] = useState<number>(4);
  const [simTopP, setSimTopP] = useState<number>(0.9);

  // Token names mapped to logits
  const tokenNames = ['AI', 'Model', 'Logits', 'Token'];

  // Calculations for Simulator
  const computeSimulation = () => {
    // 1. Raw Softmax (Temp = 1.0)
    const rawExps = logits.map(z => Math.exp(z));
    const sumRawExps = rawExps.reduce((a, b) => a + b, 0);
    const rawProbs = rawExps.map(e => e / sumRawExps);

    // 2. Temperature Adjusted Softmax
    let tempProbs: number[] = [];
    if (simTemp < 0.05) {
      // Numerical argmax bounds collapse
      const maxLogit = Math.max(...logits);
      const maxIdx = logits.indexOf(maxLogit);
      tempProbs = logits.map((_, i) => (i === maxIdx ? 1.0 : 0.0));
    } else {
      const scaledLogits = logits.map(z => z / simTemp);
      const maxScaled = Math.max(...scaledLogits);
      const tempExps = scaledLogits.map(s => Math.exp(s - maxScaled));
      const sumTempExps = tempExps.reduce((a, b) => a + b, 0);
      tempProbs = tempExps.map(e => e / sumTempExps);
    }

    // 3. Create pipeline items and sort descending by adjusted probability
    const pipelineItems = logits.map((logit, idx) => ({
      name: tokenNames[idx],
      logit: logit,
      rawProb: rawProbs[idx],
      tempProb: tempProbs[idx],
      rank: 0,
      topKKept: false,
      cumulativeProb: 0,
      topPKept: false,
      finalProb: 0
    }));

    // Sort descending
    pipelineItems.sort((a, b) => b.tempProb - a.tempProb);

    // Assign rank
    pipelineItems.forEach((item, idx) => {
      item.rank = idx + 1;
    });

    // 4. Apply Top-K filtering
    pipelineItems.forEach(item => {
      item.topKKept = item.rank <= simTopK;
    });

    // 5. Apply Top-P filtering
    let runningCum = 0;
    let topPBoundReached = false;

    pipelineItems.forEach(item => {
      if (!item.topKKept) {
        item.topPKept = false;
        item.cumulativeProb = 0;
        return;
      }

      const prevCum = runningCum;
      runningCum += item.tempProb;
      item.cumulativeProb = runningCum;

      if (!topPBoundReached) {
        item.topPKept = true;
        if (prevCum >= simTopP) {
          item.topPKept = false;
          topPBoundReached = true;
        } else if (runningCum >= simTopP) {
          item.topPKept = true;
          topPBoundReached = true;
        }
      } else {
        item.topPKept = false;
      }
    });

    // 6. Renormalize final probabilities
    const sumKeptProb = pipelineItems
      .filter(item => item.topKKept && item.topPKept)
      .reduce((sum, item) => sum + item.tempProb, 0);

    if (sumKeptProb > 0) {
      pipelineItems.forEach(item => {
        if (item.topKKept && item.topPKept) {
          item.finalProb = item.tempProb / sumKeptProb;
        } else {
          item.finalProb = 0;
        }
      });
    } else {
      // Fallback: force highest rank
      pipelineItems.forEach((item, idx) => {
        if (idx === 0) {
          item.topKKept = true;
          item.topPKept = true;
          item.finalProb = 1.0;
        } else {
          item.finalProb = 0;
        }
      });
    }

    return pipelineItems;
  };

  const simResults = computeSimulation();

  // Tab 3: Tokenizer & Cost Estimator State
  const [inputText, setInputText] = useState<string>(
    'AI models process texts in discrete byte chunks. Hyperparameters shape final logits.'
  );

  // Tokenizer metrics
  const charCount = inputText.length;
  const gptTokens = Math.max(1, Math.round(charCount / 4.0));
  const llamaTokens = Math.max(1, Math.round(charCount / 3.6));

  // OpenAI: $0.15 per 1M tokens, Llama: $0.05 per 1M tokens
  const gptCost = (gptTokens / 1_000_000) * 0.15;
  const llamaCost = (llamaTokens / 1_000_000) * 0.05;

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-16 animate-fade-in text-left">
      {/* Premium Hub Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-gradient-to-r from-indigo-950/45 via-purple-950/20 to-transparent p-6 rounded-2xl border border-white/5 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-60"></div>
        <div className="space-y-1.5 z-10">
          <h2 className="text-2xl font-extrabold text-white flex items-center space-x-2.5 tracking-tight">
            <GraduationCap className="h-6 w-6 text-indigo-400" />
            <span>AI Interview Preparation & Learning Hub</span>
          </h2>
          <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
            Master the mathematical, algorithmic, and engineering principles behind LLM hyperparameters. Play with the real-time inference math pipeline, estimate tokenization costs, and drill core interview concepts.
          </p>
        </div>

        {/* Readiness Circular Widget */}
        <div className="flex items-center space-x-4 bg-slate-950/50 px-4 py-3 rounded-xl border border-slate-900 z-10">
          <div className="relative h-14 w-14 flex items-center justify-center">
            <svg className="absolute inset-0 w-full h-full transform -rotate-90">
              <circle
                cx="28"
                cy="28"
                r="24"
                className="stroke-slate-900 fill-none"
                strokeWidth="4"
              />
              <circle
                cx="28"
                cy="28"
                r="24"
                className="stroke-indigo-500 fill-none transition-all duration-500 ease-in-out"
                strokeWidth="4"
                strokeDasharray={`${2 * Math.PI * 24}`}
                strokeDashoffset={`${2 * Math.PI * 24 - (readinessScore / 100) * (2 * Math.PI * 24)}`}
              />
            </svg>
            <span className="text-[11px] font-extrabold text-white">{readinessScore}%</span>
          </div>
          <div className="text-left space-y-0.5">
            <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-widest">Prep Readiness</p>
            <p className="text-xs font-semibold text-slate-200">
              {masteredCount} of {totalCount} Mastered
            </p>
          </div>
        </div>
      </div>

      {/* Modern Horizontal Navigation Tabs */}
      <div className="flex border-b border-white/5 p-1 gap-2 bg-[#050b14]/80 rounded-xl max-w-lg">
        <button
          onClick={() => setActiveTab('drill')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'drill'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
          }`}
        >
          <Award className="h-4 w-4" />
          <span>Interview Q&A Arena</span>
        </button>

        <button
          onClick={() => setActiveTab('simulator')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'simulator'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
          }`}
        >
          <Sliders className="h-4 w-4" />
          <span>Inference Math Lab</span>
        </button>

        <button
          onClick={() => setActiveTab('tokenizer')}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'tokenizer'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/10'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
          }`}
        >
          <Calculator className="h-4 w-4" />
          <span>Token & Cost Estimator</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === 'drill' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
          {/* FAQ Flashcard Arena */}
          <div className="col-span-1 lg:col-span-8 space-y-6">
            <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-5 shadow-xl">
              <div className="flex justify-between items-center pb-3 border-b border-white/5">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
                  <BookOpen className="h-4.5 w-4.5 text-indigo-400" />
                  <span>Technical Interview Drills</span>
                </h3>

                {/* Filter Toggles */}
                <div className="flex gap-1.5 text-[9px] font-bold">
                  <button
                    onClick={() => setFaqFilter('all')}
                    className={`px-2.5 py-1 rounded transition-all cursor-pointer ${
                      faqFilter === 'all'
                        ? 'bg-indigo-950 text-indigo-300 border border-indigo-500/20'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    All ({totalCount})
                  </button>
                  <button
                    onClick={() => setFaqFilter('mastered')}
                    className={`px-2.5 py-1 rounded transition-all cursor-pointer ${
                      faqFilter === 'mastered'
                        ? 'bg-green-950 text-green-300 border border-green-500/20'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Mastered ({masteredCount})
                  </button>
                  <button
                    onClick={() => setFaqFilter('review')}
                    className={`px-2.5 py-1 rounded transition-all cursor-pointer ${
                      faqFilter === 'review'
                        ? 'bg-rose-950 text-rose-300 border border-rose-500/20'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Needs Review ({Object.values(cardMastery).filter(v => v === 'review').length})
                  </button>
                </div>
              </div>

              {filteredFaqs.length === 0 ? (
                <div className="text-center py-12 space-y-3 bg-slate-950/35 border border-dashed border-white/5 rounded-xl">
                  <AlertCircle className="h-8 w-8 text-slate-500 mx-auto" />
                  <p className="text-xs font-medium text-slate-400">No questions found matching the filter.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredFaqs.map(({ q, novice, architect, tag, idx }) => {
                    const isExpanded = expandedFaq === idx;
                    const status = cardMastery[idx] || 'none';

                    return (
                      <div
                        key={idx}
                        className={`p-4 rounded-xl border transition-all text-left relative overflow-hidden ${
                          isExpanded
                            ? 'bg-slate-950/60 border-indigo-500/20'
                            : 'bg-slate-950/35 border-slate-900 hover:border-slate-800'
                        }`}
                      >
                        {/* Status border indicator */}
                        {status === 'mastered' && (
                          <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-green-500"></div>
                        )}
                        {status === 'review' && (
                          <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-rose-500"></div>
                        )}

                        <button
                          onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                          className="flex items-start justify-between w-full font-bold text-slate-200 text-left outline-none cursor-pointer gap-4"
                        >
                          <div className="flex items-start space-x-3 flex-1">
                            <HelpCircle className="h-5 w-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                            <div className="space-y-1">
                              <h4 className="text-xs font-bold leading-normal text-slate-200">
                                {q}
                              </h4>
                              <div className="flex gap-2">
                                <span className="inline-block text-[8px] bg-indigo-500/10 text-indigo-400 border border-indigo-500/15 px-1.5 py-0.5 rounded font-mono uppercase tracking-wider">
                                  {tag}
                                </span>
                                {status === 'mastered' && (
                                  <span className="inline-block text-[8px] bg-green-500/10 text-green-400 border border-green-500/15 px-1.5 py-0.5 rounded font-bold uppercase">
                                    Mastered
                                  </span>
                                )}
                                {status === 'review' && (
                                  <span className="inline-block text-[8px] bg-rose-500/10 text-rose-400 border border-rose-500/15 px-1.5 py-0.5 rounded font-bold uppercase">
                                    Needs Review
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="h-4.5 w-4.5 text-slate-500 flex-shrink-0" />
                          ) : (
                            <ChevronDown className="h-4.5 w-4.5 text-slate-500 flex-shrink-0" />
                          )}
                        </button>

                        {isExpanded && (
                          <div className="mt-4 pt-4 border-t border-slate-900 text-xs text-slate-300 leading-relaxed animate-fade-in space-y-4">
                            {/* Novice Section */}
                            <div className="space-y-1 bg-slate-950/20 p-3 rounded-lg border border-slate-900">
                              <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center space-x-1.5">
                                <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                                <span>🌟 Conceptual Analogy (Novice Mode)</span>
                              </p>
                              <p className="text-[11px] text-slate-350 leading-relaxed pl-1">
                                {novice}
                              </p>
                            </div>

                            {/* Architect Section */}
                            <div className="space-y-1 bg-purple-950/5 p-3 rounded-lg border border-purple-950/20">
                              <p className="text-[10px] font-bold text-purple-400 uppercase tracking-widest flex items-center space-x-1.5">
                                <Terminal className="h-3.5 w-3.5 text-purple-400" />
                                <span>🎓 System Architect Rigor (Deep Dive)</span>
                              </p>
                              <p className="text-[11px] text-slate-400 leading-relaxed pl-1 font-mono whitespace-pre-wrap">
                                {architect}
                              </p>
                            </div>

                            {/* Mastery Switchers */}
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pt-2 gap-3 text-[10px] font-semibold border-t border-slate-900/50">
                              <span className="text-slate-500">How is your preparation on this concept?</span>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => {
                                    const next = { ...cardMastery, [idx]: 'review' as const };
                                    saveMastery(next);
                                  }}
                                  className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                    status === 'review'
                                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 font-extrabold shadow'
                                      : 'border-slate-800 text-slate-400 hover:text-slate-300 hover:bg-slate-900'
                                  }`}
                                >
                                  Needs Review 🚨
                                </button>
                                <button
                                  onClick={() => {
                                    const next = { ...cardMastery, [idx]: 'mastered' as const };
                                    saveMastery(next);
                                  }}
                                  className={`px-3 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                    status === 'mastered'
                                      ? 'bg-green-500/10 border-green-500/30 text-green-400 font-extrabold shadow'
                                      : 'border-slate-800 text-slate-400 hover:text-slate-300 hover:bg-slate-900'
                                  }`}
                                >
                                  Mastered ✓
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column Side Panel */}
          <div className="col-span-1 lg:col-span-4 space-y-6">
            {/* Quick Practice Promo */}
            <div className="glass-panel p-5 bg-[#0b1528]/35 border border-purple-500/10 shadow-lg text-left space-y-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-purple-500 to-indigo-500 opacity-60"></div>
              <div className="flex items-center space-x-2">
                <Sparkles className="h-4.5 w-4.5 text-purple-400" />
                <h4 className="text-[11px] font-bold text-white uppercase tracking-wider">Test Theory In Real-time</h4>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed">
                Want to see the direct mathematical outcomes of these technical questions? Flip to the **Inference Math Lab** tab to adjust logit scales and temperatures with immediate formulaic breakdowns!
              </p>
              <div>
                <button
                  onClick={() => setActiveTab('simulator')}
                  className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
                >
                  <span>Open Inference Math Lab</span>
                  <Sliders className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Structured Guidelines Checklist */}
            <div className="glass-panel p-5 bg-[#070f1e]/85 border border-white/5 space-y-4 shadow-xl">
              <h4 className="text-[11px] font-bold text-slate-300 uppercase tracking-wider pb-2 border-b border-white/5">
                Technical Interview Roadmap
              </h4>
              <ul className="space-y-3 text-[10px] text-slate-400 leading-normal">
                <li className="flex items-start space-x-2.5">
                  <CheckCircle2 className="h-4 w-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                  <span>Be ready to write down the **Softmax probability formula** and state the impact of $T$ values.</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle2 className="h-4 w-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                  <span>Understand the **division-by-zero anomaly** when $T \to 0$ and how systems pick Argmax.</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle2 className="h-4 w-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                  <span>Differentiate between the **static selection constraints** of Top-K and **dynamic distributions** of Top-P.</span>
                </li>
                <li className="flex items-start space-x-2.5">
                  <CheckCircle2 className="h-4 w-4 text-indigo-400 flex-shrink-0 mt-0.5" />
                  <span>Explain the **additive logit taxes** of Frequency vs Presence penalties.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
          {/* Simulator Settings Column */}
          <div className="col-span-1 lg:col-span-4 space-y-6">
            <div className="glass-panel p-5 bg-[#070f1e]/85 border border-white/5 space-y-5 shadow-xl">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider pb-2 border-b border-white/5 flex items-center space-x-2">
                <Sliders className="h-4.5 w-4.5 text-indigo-400" />
                <span>Sim Pipeline Sliders</span>
              </h3>

              {/* Logit Inputs */}
              <div className="space-y-3.5">
                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">
                  1. Set Raw Logits ($z_i$)
                </p>
                {logits.map((val, idx) => (
                  <div key={idx} className="space-y-1.5 bg-slate-950/40 p-2.5 rounded-lg border border-slate-900">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="font-bold text-slate-200">Token {tokenNames[idx]}</span>
                      <span className="font-mono text-indigo-400 font-bold">z = {val.toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min="-5.0"
                      max="10.0"
                      step="0.5"
                      value={val}
                      onChange={e => {
                        const newLogits = [...logits];
                        newLogits[idx] = parseFloat(e.target.value);
                        setLogits(newLogits);
                      }}
                      className="w-full"
                    />
                  </div>
                ))}
              </div>

              {/* Hyperparameter Settings */}
              <div className="space-y-4 pt-2 border-t border-slate-900">
                <p className="text-[10px] font-bold text-purple-400 uppercase tracking-widest">
                  2. Apply Filtering Parameters
                </p>

                {/* Temperature */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-bold text-slate-300">Temperature (T)</span>
                    <span className="font-mono text-purple-400 font-bold">{simTemp.toFixed(2)}</span>
                  </div>
                  <input
                    type="range"
                    min="0.01"
                    max="2.0"
                    step="0.05"
                    value={simTemp}
                    onChange={e => setSimTemp(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-[8px] text-slate-500 font-mono">
                    <span>Deterministic (0.01)</span>
                    <span>Uniform (2.0)</span>
                  </div>
                </div>

                {/* Top-K */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-bold text-slate-300">Top-K limit</span>
                    <span className="font-mono text-fuchsia-400 font-bold">{simTopK}</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="4"
                    step="1"
                    value={simTopK}
                    onChange={e => setSimTopK(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-[8px] text-slate-500 font-mono">
                    <span>Keep Top 1</span>
                    <span>Keep All (4)</span>
                  </div>
                </div>

                {/* Top-P */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-bold text-slate-300">Top-P (Nucleus)</span>
                    <span className="font-mono text-emerald-400 font-bold">{(simTopP * 100).toFixed(0)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0.1"
                    max="1.0"
                    step="0.05"
                    value={simTopP}
                    onChange={e => setSimTopP(parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-[8px] text-slate-500 font-mono">
                    <span>Strict (10%)</span>
                    <span>Pass All (100%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Simulator Calculations Board */}
          <div className="col-span-1 lg:col-span-8 space-y-6">
            <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-5 shadow-xl">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center space-x-2">
                  <Layers className="h-4.5 w-4.5 text-indigo-400" />
                  <span>Pipeline Math Tracing Feed</span>
                </h3>
                <button
                  onClick={() => {
                    setLogits([6.0, 4.0, 2.5, 1.0]);
                    setSimTemp(0.7);
                    setSimTopK(4);
                    setSimTopP(0.9);
                  }}
                  className="p-1 rounded hover:bg-slate-900 border border-slate-900 text-slate-400 hover:text-slate-200 cursor-pointer"
                  title="Reset Simulator"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Simulator Grid */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[10px] text-slate-300 border-collapse">
                  <thead>
                    <tr className="border-b border-slate-900 font-semibold text-slate-400 uppercase tracking-wider text-[8px]">
                      <th className="py-2.5 px-3">Token Rank</th>
                      <th className="py-2.5 px-3">Raw Logit</th>
                      <th className="py-2.5 px-3">Raw Prob (T=1.0)</th>
                      <th className="py-2.5 px-3">Temp Prob (T={simTemp.toFixed(2)})</th>
                      <th className="py-2.5 px-3">Top-K / Top-P Filters</th>
                      <th className="py-2.5 px-3 text-right">Final Prob</th>
                    </tr>
                  </thead>
                  <tbody>
                    {simResults.map((item) => {
                      const isPruned = !item.topKKept || !item.topPKept;

                      return (
                        <tr
                          key={item.name}
                          className={`border-b border-slate-900/40 font-mono transition-colors ${
                            isPruned ? 'bg-slate-950/15 opacity-55' : 'bg-slate-950/45 hover:bg-slate-900/30'
                          }`}
                        >
                          {/* Rank */}
                          <td className="py-3 px-3">
                            <span className="bg-slate-900 px-2 py-0.5 rounded text-slate-400 font-bold border border-slate-900">
                              #{item.rank}
                            </span>
                            <span className="font-bold text-slate-200 ml-2">{item.name}</span>
                          </td>

                          {/* Raw Logit */}
                          <td className="py-3 px-3 text-slate-300">
                            {item.logit.toFixed(1)}
                          </td>

                          {/* Raw Prob */}
                          <td className="py-3 px-3">
                            <div className="space-y-1 w-24">
                              <span>{(item.rawProb * 100).toFixed(1)}%</span>
                              <div className="h-1 bg-slate-900 rounded-full overflow-hidden w-full">
                                <div
                                  className="h-full bg-slate-500 rounded-full transition-all duration-300"
                                  style={{ width: `${item.rawProb * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>

                          {/* Temperature Prob */}
                          <td className="py-3 px-3">
                            <div className="space-y-1 w-28">
                              <span className="text-purple-400 font-bold">{(item.tempProb * 100).toFixed(1)}%</span>
                              <div className="h-1 bg-slate-900 rounded-full overflow-hidden w-full">
                                <div
                                  className="h-full bg-purple-500 rounded-full transition-all duration-300"
                                  style={{ width: `${item.tempProb * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>

                          {/* Top-K / Top-P Kept Status */}
                          <td className="py-3 px-3 text-[9px] font-bold">
                            <div className="flex flex-col gap-1">
                              {/* Top-K Status */}
                              <span className="flex items-center space-x-1">
                                <span>K:</span>
                                {item.topKKept ? (
                                  <span className="text-green-400">KEPT</span>
                                ) : (
                                  <span className="text-rose-500">PRUNED (Rank &gt; {simTopK})</span>
                                )}
                              </span>

                              {/* Top-P Status */}
                              {item.topKKept && (
                                <span className="flex items-center space-x-1">
                                  <span>P:</span>
                                  {item.topPKept ? (
                                    <span className="text-green-400">
                                      KEPT ({ (item.cumulativeProb * 100).toFixed(0) }% &le; {simTopP * 100}%)
                                    </span>
                                  ) : (
                                    <span className="text-rose-500">
                                      PRUNED (Cum { (item.cumulativeProb * 100).toFixed(0) }% &gt; {simTopP * 100}%)
                                    </span>
                                  )}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Final Renormalized Prob */}
                          <td className="py-3 px-3 text-right">
                            <div className="space-y-1 w-28 ml-auto">
                              <span className="text-emerald-400 font-extrabold text-xs">{(item.finalProb * 100).toFixed(1)}%</span>
                              <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden w-full">
                                <div
                                  className="h-full bg-gradient-to-r from-emerald-500 to-indigo-500 rounded-full transition-all duration-300"
                                  style={{ width: `${item.finalProb * 100}%` }}
                                ></div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Math Explanation Box */}
              <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-900 space-y-2">
                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center space-x-1.5">
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Pipeline Math Tracing Log</span>
                </p>
                <div className="text-[9.5px] text-slate-400 space-y-1.5 leading-relaxed font-mono pl-1">
                  <p>
                    * **Logits** adjusted via temperature: $z&apos; = z / T$ ={' '}
                    <span className="text-slate-300">
                      [{logits.map(z => (z / simTemp).toFixed(1)).join(', ')}]
                    </span>
                  </p>
                  <p>
                    * **Numerical subtraction** for exponent stability ($z&apos; - \max(z&apos;)$):{' '}
                    <span className="text-slate-300">
                      [{logits.map(z => (z / simTemp - Math.max(...logits.map(l => l / simTemp))).toFixed(1)).join(', ')}]
                    </span>
                  </p>
                  <p>
                    * **Top-K filter** cuts vocabulary size to {simTopK} candidate tokens.
                  </p>
                  <p>
                    * **Top-P (Nucleus) filter** computes running cumulative percentages and discards tokens exceeding {simTopP * 100}%.
                  </p>
                  <p>
                    * **Renormalization** divides the kept temperature probabilities by{' '}
                    <span className="text-emerald-400 font-bold">
                      {simResults
                        .filter(i => i.topKKept && i.topPKept)
                        .reduce((s, i) => s + i.tempProb, 0)
                        .toFixed(3)}
                    </span>{' '}
                    to reset cumulative odds back to 100%.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'tokenizer' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
          {/* Tokenizer Text Area */}
          <div className="col-span-1 lg:col-span-7 space-y-6">
            <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-4 shadow-xl">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider pb-2 border-b border-white/5 flex items-center space-x-2">
                <Calculator className="h-4.5 w-4.5 text-indigo-400" />
                <span>Text Compression Lab</span>
              </h3>

              <div className="space-y-1.5 text-left">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                  Test Phrase Input
                </label>
                <textarea
                  value={inputText}
                  onChange={e => setInputText(e.target.value)}
                  placeholder="Type words, phrases, or paragraph structures here..."
                  className="w-full h-36 bg-slate-950/50 border border-slate-900 rounded-xl p-3.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500/50 font-mono leading-relaxed"
                />
              </div>

              <div className="flex justify-between text-[10px] font-bold text-slate-500">
                <span>Character Count: <span className="text-slate-350">{charCount}</span> chars</span>
                <span>Estimate Ratios: ~4.0 for BPE, ~3.6 for SentencePiece</span>
              </div>
            </div>
          </div>

          {/* Tokenizer Ratios & Cost Estimates Column */}
          <div className="col-span-1 lg:col-span-5 space-y-6">
            <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-5 shadow-xl">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider pb-2 border-b border-white/5 flex items-center space-x-2">
                <Coins className="h-4.5 w-4.5 text-indigo-400" />
                <span>API Cost Comparison</span>
              </h3>

              {/* Estimate Grid */}
              <div className="space-y-4">
                {/* OpenAI (BPE) */}
                <div className="p-4 rounded-xl bg-slate-950/45 border border-slate-900 space-y-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-bold text-slate-250">OpenAI BPE (cl100k_base)</h4>
                      <p className="text-[9px] text-indigo-400 font-mono font-bold uppercase">Ratio: ~4.0 chars/token</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-white bg-slate-900 border border-slate-900 px-2 py-0.5 rounded">
                      {gptTokens} Tokens
                    </span>
                  </div>

                  <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden w-full">
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all"
                      style={{ width: `${Math.min(100, (gptTokens / charCount) * 100 * 4)}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center text-[10px] font-semibold">
                    <span className="text-slate-500">Pricing Model: $0.15 / 1M</span>
                    <span className="text-slate-300 font-mono">
                      Cost: ${gptCost.toFixed(8)}
                    </span>
                  </div>
                </div>

                {/* Llama (SentencePiece) */}
                <div className="p-4 rounded-xl bg-slate-950/45 border border-slate-900 space-y-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-bold text-slate-250">Meta Llama (SentencePiece)</h4>
                      <p className="text-[9px] text-indigo-400 font-mono font-bold uppercase">Ratio: ~3.6 chars/token</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-white bg-slate-900 border border-slate-900 px-2 py-0.5 rounded">
                      {llamaTokens} Tokens
                    </span>
                  </div>

                  <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden w-full">
                    <div
                      className="h-full bg-purple-500 rounded-full transition-all"
                      style={{ width: `${Math.min(100, (llamaTokens / charCount) * 100 * 3.6)}%` }}
                    ></div>
                  </div>

                  <div className="flex justify-between items-center text-[10px] font-semibold">
                    <span className="text-slate-500">Pricing Model: $0.05 / 1M</span>
                    <span className="text-slate-300 font-mono">
                      Cost: ${llamaCost.toFixed(8)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Explanatory Box */}
              <div className="bg-slate-950/45 p-3 rounded-lg border border-slate-900 leading-relaxed text-[10px] text-slate-400 space-y-1.5">
                <p className="font-bold text-slate-300 flex items-center space-x-1">
                  <AlertCircle className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Why does this compression gap exist?</span>
                </p>
                <p className="text-[9.5px]">
                  * **BPE vocabularies** group frequent character clusters into single tokens, collapsing words like &ldquo;Hyperparameter&rdquo; from 14 chars down to just 3 tokens!
                </p>
                <p className="text-[9.5px]">
                  * **Llama** uses a specialized tokenizer that treats spaces as unique prefix byte blocks, creating a denser character-to-token ratio, yielding higher token counts for identical prose blocks.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
