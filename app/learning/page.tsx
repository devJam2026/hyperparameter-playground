'use client';

import React from 'react';
import { BookOpen, GraduationCap, ChevronDown, Sparkles, Terminal, FileText, CheckCircle2 } from 'lucide-react';

export default function LearningPage() {
  const faqItems = [
    {
      q: 'What are raw Logits in language models?',
      a: 'Logits represent the raw, unnormalized outputs of the final linear layer in a Transformer model. They are raw scores assigned to each token in the vocabulary. A higher logit means the model believes that token is more likely to appear next. They are unconstrained numbers (can be positive, negative, or zero) and do not sum to 100% until passed through a Softmax function.',
    },
    {
      q: 'How does Temperature mathematically scale probabilities?',
      a: 'Temperature divides the raw logits before they enter the Softmax function. Divide logits by T: z_i / T. At low temperatures (T < 0.2), the gaps between the highest logit and other logits approach infinity, causing Softmax to collapse into a deterministic "one-hot" vector (argmax). At high temperatures (T > 1.2), all scaled logits approach 0.0, causing the exponents (e^0 = 1) to become equal, which results in a flat, uniform probability distribution (maximum entropy/chaos).',
    },
    {
      q: 'Why is Top-P (Nucleus) generally preferred over Top-K in production?',
      a: 'Top-K prunes vocabulary to a fixed number of tokens (e.g., K = 20), regardless of confidence. Under highly predictable scenarios (e.g., "The capital of France is [Paris]"), this keeps 19 unnecessary, low-probability tokens. Under highly ambiguous scenarios (e.g., "Yesterday I went to the [shop/bank/park]"), K = 20 might exclude viable choices. Top-P dynamically prunes the pool based on confidence, closing the selection boundary instantly if a single token dominates, and expanding it to multiple tokens if there is a flat tie.',
    },
    {
      q: 'What is the difference between Frequency and Presence Penalties?',
      a: 'Frequency Penalty subtracts a tax from a token\'s logit that scales linearly with how many times that token has already appeared in the completion (count * frequency_penalty). This halts localized phrase loops. Presence Penalty subtracts a one-time static tax if a token has appeared at least once, regardless of count (1 * presence_penalty). This encourages the model to pivot to entirely new topics and themes.',
    },
  ];

  const parametersList = [
    {
      name: 'Temperature',
      analogy: 'The Creativity Heat',
      math: 'z_i / T',
      range: '0.0 to 2.0 (default 0.7)',
      desc: 'Controls predictability. Dividing logits by low numbers sharpens probabilities; dividing by high numbers flattens them.',
    },
    {
      name: 'Top-P (Nucleus)',
      analogy: 'The Dynamic Guest List',
      math: 'sum(P_i) >= p',
      range: '0.0 to 1.0 (default 1.0)',
      desc: 'Sorts tokens descending and prunes the pool, keeping only the smallest set whose combined probability reaches the threshold p.',
    },
    {
      name: 'Top-K',
      analogy: 'The VIP Word Limit',
      math: 'rank_i <= k',
      range: '1 to 100 (default 40)',
      desc: 'Restricts selection strictly to the top K highest-scoring tokens, discarding the rest of the vocabulary regardless of their probability values.',
    },
    {
      name: 'Frequency Penalty',
      analogy: 'The Word Tax',
      math: 'count * penalty',
      range: '-2.0 to 2.0 (default 0.0)',
      desc: 'Subtracts a repeating penalty score that increases with every additional reuse of a specific word, halting localized loops.',
    },
    {
      name: 'Presence Penalty',
      analogy: 'The Topic Reward',
      math: 'exists * penalty',
      range: '-2.0 to 2.0 (default 0.0)',
      desc: 'Subtracts a flat penalty tax if a token has already been used once. Pushes the model to explore and introduce new thematic themes.',
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex justify-between items-center bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-transparent p-6 rounded-2xl border border-white/5 shadow-md">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-white flex items-center space-x-2 tracking-tight">
            <GraduationCap className="h-5 w-5 text-indigo-400" />
            <span>AI Interview Preparation & Learning Hub</span>
          </h2>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            Acquire deep, interview-level understanding of GenAI parameters. Study clear analogies for quick intuition, and master mathematical equations to pass rigorous technical interviews.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Parameter Analogy Crib sheets */}
        <div className="col-span-1 lg:col-span-7 space-y-6">
          <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-5 shadow-xl">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider pb-3 border-b border-white/5 flex items-center space-x-2">
              <BookOpen className="h-4.5 w-4.5 text-indigo-400" />
              <span>Parameter Crib Sheets</span>
            </h3>

            <div className="space-y-4">
              {parametersList.map((p) => (
                <div key={p.name} className="p-4 rounded-xl bg-slate-950/45 border border-slate-900 space-y-2 text-left hover:border-indigo-500/10 transition-colors">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">{p.name}</h4>
                      <p className="text-[9px] text-indigo-400 font-semibold uppercase tracking-wider mt-0.5">Analogy: {p.analogy}</p>
                    </div>
                    <span className="font-mono text-[9px] font-bold text-fuchsia-400 bg-fuchsia-500/5 px-2 py-0.5 border border-fuchsia-500/10 rounded">
                      Formula: {p.math}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-normal">
                    {p.desc}
                  </p>
                  <p className="text-[9px] text-slate-500 font-semibold">Standard Scope: {p.range}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Interview FAQ accordions */}
        <div className="col-span-1 lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-5 shadow-xl">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider pb-3 border-b border-white/5 flex items-center space-x-2">
              <Terminal className="h-4.5 w-4.5 text-indigo-400" />
              <span>Interview Q&A Drills</span>
            </h3>

            <div className="space-y-4.5">
              {faqItems.map((item, index) => (
                <div key={index} className="space-y-2 text-left">
                  <div className="flex items-start space-x-2">
                    <CheckCircle2 className="h-4 w-4 text-indigo-500 flex-shrink-0 mt-0.5" />
                    <h4 className="text-xs font-bold text-slate-200 leading-snug">
                      {item.q}
                    </h4>
                  </div>
                  <div className="pl-6 text-[10px] text-slate-400 leading-relaxed bg-slate-950/30 p-2.5 rounded-lg border border-slate-900/60">
                    {item.a}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
