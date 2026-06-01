'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  GraduationCap,
  Sparkles,
  Terminal,
  FileText,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  BrainCircuit,
  HelpCircle,
  TrendingUp,
  Coins
} from 'lucide-react';
import Link from 'next/link';

export default function LearningPage() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);
  const [expandedParam, setExpandedParam] = useState<number | null>(0);

  const faqItems = [
    {
      q: 'Why does Temperature divide logits BEFORE Softmax, and not after?',
      a: 'If we scaled probabilities after Softmax, it would only amplify or compress the final normalized percentages without shifting the emergent mathematical focus. Mathematically, dividing the raw exponents before Softmax—i.e., e^(z_i / T)—allows the Temperature coefficient to act as a scale parameter on the logits log-odds space. When T → 0, the exponential differences between the highest logit and other logits stretch toward infinity, leading to a deterministic Argmax peak. If we divided after Softmax, the ratio between probabilities would remain constant and could not trigger this collapse.',
      tag: 'Logit Exponents Math'
    },
    {
      q: 'How do Frequency and Presence penalties adjust raw logits mathematically?',
      a: 'Penalties act as a negative bias applied directly to raw logits prior to Softmax scaling. The adjusted logit formula is: z_i\' = z_i - (c_i * frequency_penalty) - (u_i * presence_penalty). Where c_i is the frequency count (the exact number of times token i has appeared in the completion) and u_i is the presence indicator (1 if c_i > 0, else 0). Frequency penalty taxes words linearly with reuse (ideal for localized loop breaks), while presence penalty applies a flat static tax (ideal for topic exploration).',
      tag: 'Raw Logits Tuning'
    },
    {
      q: 'Why does a Temperature of T → 0 require numerical bounds protection?',
      a: 'At T = 0.0, dividing logits (z_i / 0) yields a division-by-zero error, resulting in NaN values. To prevent application crashes, production inference engines and our math calculators implement numerical bounds protection: when T is below a safety threshold (e.g., T < 0.05), the Softmax division loop is bypassed entirely. The engine performs a direct Argmax search, identifying the single highest raw logit and assigning it a probability of 1.0 (100%), while setting all other tokens to 0.0.',
      tag: 'Numerical Stability'
    },
    {
      q: 'Under what conditions does Top-P (Nucleus) filter better than Top-K in production?',
      a: 'Top-K restricts vocabulary to a fixed count (e.g., K = 30) regardless of the model\'s confidence spread. In highly deterministic contexts (e.g., "The capital of Germany is [Berlin]"), K=30 is excessively broad, retaining 29 low-probability junk words. Conversely, in highly ambiguous scenarios (e.g., "Yesterday I visited the [zoo/park/doctor/store]"), K=30 might crop out viable context. Top-P solves this dynamically by adjusting the cutoff size: if a single word dominates with 95% confidence, Top-P 0.90 immediately crops the pool to that single word. If confidence is flat, it expands the pool to include all tied candidates.',
      tag: 'Nucleus Pruning'
    },
    {
      q: 'What is the emergent impact of negative values in presence and frequency penalties?',
      a: 'While positive penalties discourage word reuse, negative penalties (-2.0 to 0.0) act as a rewards bias, actively encouraging the model to repeat previously generated words and tokens. In production, this can be leveraged for creative text generation—such as mimicking a character with a stutter, repeating a chorus/refrain in poetry generators, or forcing a structured code model to reuse exact variable names declared in the header prompt.',
      tag: 'Creative Hallucinations'
    },
    {
      q: 'Explain the conceptual difference between Tokenizer character-ratios in GPT vs Llama.',
      a: 'Tokenizers parse text into numerical integers before feed-forward processing. OpenAI models utilize standard Byte-Pair Encoding (BPE) vocabularies (e.g., cl100k_base), averaging a character-to-token ratio of ~4.0 (approx 4 chars per token). Meta\'s Llama models rely on SentencePiece tokenizers, which process spaces as distinct sub-tokens and have a slightly larger vocabulary representation, yielding a ratio of ~3.6 characters per token. Llama\'s tokenizer is optimized to yield higher token counts for identical text blocks.',
      tag: 'Tokenizer Mechanics'
    }
  ];

  const parametersList = [
    {
      name: 'Temperature (T)',
      analogy: 'The Particle Energy Dial',
      math: 'z_i\' = z_i / T',
      range: '0.0 to 2.0 (Balanced: 0.70)',
      intuition: 'Think of Temperature as thermal energy in physics. At high heat (T > 1.2), particles bounce chaotically, allowing lower-probability words a high chance of selection. At freezing point (T → 0), particles settle in the absolute lowest energy state—the single most predictable word.',
      rigor: 'Divides all raw logits before Softmax. Dividing by small numbers exaggerates the distance between logits (collapsing to argmax). Dividing by large numbers compresses logit spreads to 0, which Softmax converts to a uniform probability distribution (maximum entropy).'
    },
    {
      name: 'Top-P (Nucleus Sampling)',
      analogy: 'The Dynamic Guest List',
      math: 'sum(P_i) >= p',
      range: '0.0 to 1.0 (Balanced: 0.90)',
      intuition: 'Instead of choosing a fixed number of words, you decide to invite the highest-ranking words until their cumulative popularity makes up exactly P% of the room. If the top-ranked word is a super-celebrity (95%), it takes up the whole list and the door closes immediately.',
      rigor: 'Sorts tokens in descending probability order. Calculates the cumulative sum. Retains only the smallest set of tokens whose sum matches or exceeds threshold p. The remaining vocabulary is discarded, and surviving probabilities are renormalized to sum to 1.0.'
    },
    {
      name: 'Top-K Sampling',
      analogy: 'The VIP Word Limit',
      math: 'rank_i <= k',
      range: '1 to 100 (Balanced: 40)',
      intuition: 'Strict security guard who only lets the top K ranked words in the club, regardless of actual voting percentages. If K is set to 3, the 4th word is discarded even if it was tied with the 3rd word.',
      rigor: 'Restricts the candidate token pool strictly to the top K highest-probability tokens. All tokens ranked K+1 and below are permanently zeroed out prior to renormalization and sampling.'
    },
    {
      name: 'Frequency Penalty',
      analogy: 'The Word-use Tax',
      math: 'z_i\' = z_i - (count * penalty)',
      range: '-2.0 to 2.0 (Default: 0.0)',
      intuition: 'A usage tax applied to words. Every additional time the model reuses a specific word in the completion, the tax doubles, forcing the model to search for synonyms to avoid paying the tax.',
      rigor: 'Adjusts logits by subtracting a penalty score scaled linearly with how many times that exact token has already been generated. Excellent for breaking infinite model generation loops.'
    },
    {
      name: 'Presence Penalty',
      analogy: 'The Topic Reward',
      math: 'z_i\' = z_i - (exists * penalty)',
      range: '-2.0 to 2.0 (Default: 0.0)',
      intuition: 'Unlike frequency penalty, this tax does not care how many times you used a word—only if you have used it at least once. If yes, it taxes that topic and encourages the model to pivot to entirely new ideas.',
      rigor: 'Applies a flat, one-time logit reduction bias if the token\'s occurrence count is greater than zero. Used to force thematic exploration and prevent repetitive topic discussion.'
    }
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gradient-to-r from-indigo-950/40 via-purple-950/20 to-transparent p-6 rounded-2xl border border-white/5 shadow-md">
        <div className="space-y-1">
          <h2 className="text-xl font-extrabold text-white flex items-center space-x-2 tracking-tight">
            <GraduationCap className="h-5 w-5 text-indigo-400" />
            <span>AI Interview Preparation & Learning Hub</span>
          </h2>
          <p className="text-xs text-slate-400 max-w-xl leading-relaxed">
            Master rigorous mathematical definitions and algorithmic pipelines. Build intuitive analogies and study high-fidelity FAQs commonly asked in technical AI Engineering loops at major companies.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Interactive Analogy Crib Sheets */}
        <div className="col-span-1 lg:col-span-7 space-y-6">
          <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-5 shadow-xl">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider pb-3 border-b border-white/5 flex items-center space-x-2">
              <BookOpen className="h-4.5 w-4.5 text-indigo-400" />
              <span>Emergent Parameter Crib Sheets</span>
            </h3>

            <div className="space-y-4">
              {parametersList.map((p, idx) => {
                const isExpanded = expandedParam === idx;
                return (
                  <div
                    key={p.name}
                    className="p-4 rounded-xl bg-slate-950/45 border border-slate-900 transition-all hover:border-indigo-500/10 text-left"
                  >
                    <button
                      onClick={() => setExpandedParam(isExpanded ? null : idx)}
                      className="flex items-center justify-between w-full font-bold text-slate-205 text-left outline-none cursor-pointer"
                    >
                      <div className="space-y-0.5">
                        <h4 className="text-xs font-bold text-slate-200">{p.name}</h4>
                        <p className="text-[9px] text-indigo-400 font-semibold uppercase tracking-wider">
                          Analogy: {p.analogy}
                        </p>
                      </div>
                      <div className="flex items-center space-x-3 font-mono text-[9px] font-bold text-fuchsia-400">
                        <span className="bg-fuchsia-500/5 px-2 py-0.5 border border-fuchsia-500/10 rounded">
                          {p.math}
                        </span>
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="mt-4 pt-3 border-t border-slate-900 space-y-3 text-xs animate-fade-in">
                        <div className="space-y-1">
                          <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center space-x-1.5">
                            <Sparkles className="h-3 w-3 text-indigo-400" />
                            <span>🌟 Intuitive Analogy (Novice Mode)</span>
                          </p>
                          <p className="text-[11px] text-slate-350 leading-relaxed pl-4.5">
                            {p.intuition}
                          </p>
                        </div>

                        <div className="space-y-1">
                          <p className="text-[10px] font-bold text-purple-400 uppercase tracking-widest flex items-center space-x-1.5">
                            <BrainCircuit className="h-3 w-3 text-purple-400" />
                            <span>🎓 Mathematical Rigor (Interview Mode)</span>
                          </p>
                          <p className="text-[11px] text-slate-400 leading-relaxed pl-4.5 border-l border-purple-500/15">
                            {p.rigor}
                          </p>
                        </div>

                        <div className="flex justify-between items-center text-[9px] font-semibold text-slate-500 font-mono pt-1">
                          <span>Range: {p.range}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: AI Interview FAQ Drills */}
        <div className="col-span-1 lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 bg-[#070f1e]/85 border border-white/5 space-y-5 shadow-xl">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider pb-3 border-b border-white/5 flex items-center space-x-2">
              <Terminal className="h-4.5 w-4.5 text-indigo-400" />
              <span>Interview Q&A Drills</span>
            </h3>

            <div className="space-y-3.5">
              {faqItems.map((item, idx) => {
                const isExpanded = expandedFaq === idx;
                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-950/45 border border-slate-900 transition-all text-left"
                  >
                    <button
                      onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                      className="flex items-start justify-between w-full font-bold text-slate-200 text-left outline-none cursor-pointer gap-2"
                    >
                      <div className="flex items-start space-x-2 flex-1">
                        <HelpCircle className="h-4.5 w-4.5 text-indigo-400 flex-shrink-0 mt-0.5" />
                        <h4 className="text-[11px] font-bold leading-snug text-slate-200">
                          {item.q}
                        </h4>
                      </div>
                      {isExpanded ? <ChevronUp className="h-4 w-4 text-slate-500 flex-shrink-0" /> : <ChevronDown className="h-4 w-4 text-slate-500 flex-shrink-0" />}
                    </button>

                    {isExpanded && (
                      <div className="mt-3.5 pt-3 border-t border-slate-900 text-[11px] text-slate-350 leading-relaxed animate-fade-in space-y-2">
                        <div className="bg-slate-950/30 p-3 rounded-lg border border-slate-900/60 leading-relaxed whitespace-pre-wrap">
                          {item.a}
                        </div>
                        <div className="flex justify-between items-center text-[9px] font-bold text-slate-550 uppercase tracking-widest pt-1 px-1">
                          <span className="flex items-center space-x-1">
                            <Coins className="h-3 w-3 text-slate-655" />
                            <span>Focus: {item.tag}</span>
                          </span>
                          <span className="text-purple-400">Emergent Concept</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Practice Challenge CTA Block */}
          <div className="glass-panel p-5 bg-[#0b1528]/35 border border-purple-500/10 shadow-lg text-left space-y-3 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-purple-500 to-indigo-500 opacity-60"></div>
            <div className="flex items-center space-x-2">
              <Sparkles className="h-4 w-4 text-purple-400" />
              <h4 className="text-[11px] font-bold text-white uppercase tracking-wider">Launch Sandbox Evaluations</h4>
            </div>
            <p className="text-[10px] text-slate-400 leading-normal">
              Put this theoretical knowledge to the test! Launch the main playground sandbox, toggle **JSON Mode**, generate outputs, and inspect n-gram repetition frequencies and ARI grade levels in real-time.
            </p>
            <div className="pt-1">
              <Link
                href="/"
                className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-[10px] font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-all shadow-md shadow-indigo-600/10 cursor-pointer"
              >
                <span>Go to Sandbox</span>
                <CheckCircle2 className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
