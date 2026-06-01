# DevJam AI Foundation Roadmap
## Master Series: Building LLM Foundations from Scratch

Welcome to the **DevJam AI Foundation Roadmap**. This roadmap details a sequence of highly interactive, production-grade applications built to teach and demonstrate deep mastery of large language model internals, parameters, and engineering practices.

---

## 1. Roadmap Architecture

The series is built around **four distinct core modules**, each targeting a critical vector of Generative AI engineering.

```
                  ┌──────────────────────────────────────────┐
                  │      DevJam AI Foundation Roadmap        │
                  └────────────────────┬─────────────────────┘
                                       │
         ┌─────────────────────────────┼─────────────────────────────┐
         ▼                             ▼                             ▼
┌─────────────────┐           ┌─────────────────┐           ┌─────────────────┐
│ Module 1: Token │           │ Module 2: Param │           │ Module 3: State │
│  Visualizer     │           │   Playground    │           │    & Context    │
├─────────────────┤           ├─────────────────┤           ├─────────────────┤
│ BPE Tokenization│           │ Logits, Softmax │           │ Context Windows │
│ Compression &   │           │ Temp, Top-K/P,  │           │ Attention Maps  │
│ Cost Mapping    │           │ Repetition Tax  │           │ System Prompts  │
└─────────────────┘           └────────┬────────┘           └─────────────────┘
                                       │
                                       ▼
                              ┌─────────────────┐
                              │ Module 4: Apps  │
                              │ & Safety Labs   │
                              ├─────────────────┤
                              │ Scam Detector,  │
                              │ Prompt Shield,  │
                              │ JSON Validation │
                              └─────────────────┘
```

---

## 2. Deep Dive: Module Descriptions

### 🟢 Module 1: Tokenizer Visualizer
- **Concepts**: Byte-Pair Encoding (BPE), vocabulary maps, token-to-byte translations, cost estimation per million tokens.
- **Why it matters**: Developers often fail to understand *why* certain characters or code blocks consume more tokens. This visualizer helps debug cost and string splitting.

### 🔵 Module 2: Hyperparameter Playground (This Project)
- **Concepts**: Logits, Softmax scaling, Temperature, Top-K / Top-P sampling bounds, Frequency and Presence penalty maths.
- **Why it matters**: Demystifies token sampling pipeline, proving how parameters shape creativity, factualness, and repetition.

### 🟡 Module 3: Context Window Dashboard & Attention Explorer
- **Concepts**: Attention spans, sliding context window sizes, Prompt compression, Needle-in-a-Haystack (NIAH) performance tests.
- **Why it matters**: Visualizes how model recall degrades as context window fills, teaching engineers to optimize prompt context.

### 🔴 Module 4: Scam Detector & Safety Guardrails
- **Concepts**: Classification, moderation API endpoints, prompt injection detection, semantic guardrails.
- **Why it matters**: Real-world application of text analysis and boundary enforcement to shield user applications from malicious prompts or fraud vectors.

---

## 3. Playbook Integration Plan

Once all four standalone modules are completed, they will be bound together under a **Single Portfolio Portal (DevJam AI Hub)**:
- **Shared Style System**: Identical slate/indigo glassmorphic look-and-feel.
- **Unified Settings**: Universal API key settings saved across local storage.
- **Contextual Linking**: From the Token Visualizer, a user can instantly feed a tokenized string into the Hyperparameter Playground to see how those exact tokens get sampled!
