# Product Requirements Document (PRD)
## Project: Hyperparameter Playground (DevJam AI Foundation Series)

---

## 1. Executive Summary & Objective

LLM behavior is highly sensitive to generation hyperparameters. However, engineers and learners often treat parameters like `temperature`, `top-p`, `top-k`, and `penalties` as black boxes. 

The **Hyperparameter Playground** is an interactive, browser-based sandbox and learning lab designed to demystify these parameters. By combining real LLM generation experiments with high-fidelity, real-time mathematical visualizations of the sampling pipeline (logits, softmax, top-k, top-p), this application bridges the gap between abstract mathematical concepts and practical AI engineering.

This project is a standalone module of the **DevJam AI Foundation Roadmap**, designed to be a portfolio-grade asset that demonstrates deep engineering maturity.

---

## 2. Target Audience & Personas

- **Novice Developers / Students**: Need intuitive visualizations, clear analogies, and step-by-step guides to understand how temperature scales probabilities and how tokens are chosen.
- **Aspiring AI Engineers**: Need interview-ready learning notes, rigorous explanations of mathematical equations (e.g., softmax, scaling), and structured comparison of outputs to build solid intuition.
- **Production Engineers**: Need a practical sandbox to experiment with seeds, stop sequences, and JSON/Schema validation before writing production prompts.

---

## 3. Scope of Work (Phased Implementation)

### Priority Phase Group (Phases 1–4)

#### **Phase 1: Core Playground (MVP)**
- **User Story**: As a developer, I want to write a prompt, adjust basic settings, generate an LLM output, and see the performance characteristics (latency, token count).
- **Features**:
  - Prompt panels (User prompt, optional System prompt, Model selector dropdown).
  - Hyperparameter sliders: Temperature ($0.0 \le T \le 2.0$), Top-p ($0.0 \le p \le 1.0$), Max Tokens ($50 \le N \le 1000$).
  - API endpoint `/api/generate` wrapping model providers.
  - Side-by-side comparison mode for up to 3 active runs.
  - Browser local history (`localStorage`) with run persistence.

#### **Phase 2: Softmax Lab (The Math Layer)**
- **User Story**: As a learner, I want to input custom logits and adjust temperature to see how the mathematical softmax distribution changes in real time.
- **Features**:
  - Logit simulator: editable list of tokens (e.g., `blue`, `clear`, `dark`, `bright`) and their corresponding raw logits.
  - Real-time softmax probability calculations:
    $$P(x_i) = \frac{e^{z_i / T}}{\sum_{j} e^{z_j / T}}$$
  - Recharts-powered distribution chart showing pre- vs. post-temperature probabilities.
  - Interactive "Sample Token" button demonstrating weighted random sampling.

#### **Phase 3: Advanced Generation Controls**
- **User Story**: As an AI engineer, I want to control advanced parameters like repetition penalties, seeds, and stop sequences to study reproducibility and text repetition.
- **Features**:
  - Sliders for Frequency Penalty ($-2.0$ to $2.0$) and Presence Penalty ($-2.0$ to $2.0$).
  - Inputs for Seed (integer) and Stop Sequences (string list).
  - Multiple generation count (generate $n$ outputs at once).
  - Search, filter, and tagging capabilities on local run history.
  - Export capabilities: JSON, CSV, and Markdown.

#### **Phase 4: Token Filtering Visualizer (Top-K & Top-P)**
- **User Story**: As an interviewer prep student, I want to step through the exact token selection pipeline to see how Top-k and Top-p filter the vocabulary.
- **Features**:
  - **Top-k Visualizer**: Interactive selector that sorts and filters tokens based on ranks.
  - **Top-p Visualizer**: Stacking bar chart showing cumulative sum ($CS_m = \sum_{i=1}^{m} P(i)$) and highlights the cut-off boundary at the configured $p$ threshold.
  - **Pipeline Stepper**: A step-by-step visual walk-through:
    $$\text{Raw Logits} \rightarrow \text{Softmax} \rightarrow \text{Temperature Scaling} \rightarrow \text{Top-k} \rightarrow \text{Top-p} \rightarrow \text{Renormalization} \rightarrow \text{Sample}$$

---

### Secondary Phase Group (Phases 5–8)

#### **Phase 5: Analytics & Evaluation**
- Dashboard visualizing aggregate cost, total tokens used, average latency, and favorite settings.
- Heuristic-based quality metrics: Repetition score, Diversity score, Readability score.

#### **Phase 6: Structured Output & Schema Validation**
- Toggle for JSON/Schema validation mode.
- Interactive schema editor with field validation and type checks.
- Temperature vs. JSON reliability experiment visualizer.

#### **Phase 7: Multi-Model & Local Model Support**
- Abstraction layer supporting OpenAI, Google Gemini, and local Ollama APIs.
- Cross-model latency and cost comparison table.

#### **Phase 8: Portfolio Polish & Deployment**
- Standardized, premium UI shell, comprehensive README, system diagrams, and Vercel hosting.

---

## 4. Non-Functional Requirements (NFRs)

- **Performance**: Latency for mathematical simulations (Softmax, Top-K/Top-P filtering) must be $< 50\text{ms}$ (fully client-side calculations).
- **Responsiveness**: Fully responsive layout optimized for Desktop ($1440\text{px}$ width standard comparison mode) and Tablet, with a graceful single-column layout on Mobile devices.
- **Accessibility & Design**: Beautiful glassmorphic design utilizing a unified color palette (dark theme default, deep slates, vibrant indigo gradients, and precise border highlights) to guarantee a visual "wow" factor.
- **Security**: Client API keys must never touch the server logs or be stored in plain text outside the user's browser local storage.

---

## 5. Success Criteria & Metrics

1. **Functional Completeness**: A user can adjust all 6 key parameters, see the exact mathematical pipeline transformations, compare runs side-by-side, and run simulated token selections.
2. **Visual Impact**: Interactive probability tables, dynamic chart recalculations, and visual boundaries that instantly clarify how probability distributions sharpen or flatten with slider changes.
3. **Engineering Standard**: Zero lint errors, full TypeScript type safety, unified model abstraction patterns, and clean code documentation.
