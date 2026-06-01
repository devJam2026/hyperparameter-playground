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

#### **Phase 5: Client-Side Analytics & Linguistic Evaluation (Completed)**
- **User Story**: As a developer, I want to track my API usage, average response latency, total generated token costs, and evaluate the quality of LLM outputs (repetition, diversity, readability) client-side so that I can optimize performance and prompt effectiveness for free.
- **Features**:
  - **Linguistic Quality Evaluator (`lib/evaluator.ts`)**:
    - **N-Gram Repetition Calculator**: Standardizes output text, extracts 2-gram and 3-gram sequences, and scales repetition from `0` (clean) to `100` (looping).
    - **Type-Token Ratio (TTR)**: Computes vocabulary richness ($\text{unique words} / \text{total words}$) as a diversity score from `0` to `100`.
    - **Automated Readability Index (ARI)**: Calculates text grade readability and maps it to standard academic grade classifications:
      $$ARI = 4.71 \times \left(\frac{\text{characters}}{\text{words}}\right) + 0.5 \times \left(\frac{\text{words}}{\text{sentences}}\right) - 21.43$$
  - **Analytics Console Dashboard (`app/analytics/page.tsx`)**:
    - **Aggregate KPI Grid**: Total generated runs, total compiled tokens, total cumulative query cost, average latency, and average lexical diversity.
    - **Recharts Data Visualizations**: Time-series AreaChart mapping latency & cost curves; comparative BarCharts analyzing speeds across active AI engine providers.
    - **Run Audit Database Log**: Scrollable, filterable local database table compiling all historical runs with details on temperature, latency, cost, and readability metrics.

#### **Phase 6: Structured Output & JSON Schema Validation (Completed)**
- **User Story**: As an enterprise engineer, I want to enforce strict JSON structures on model outputs, validate field compliance, and review key-value parsing errors inside the UI without relying on heavy backend validation servers.
- **Features**:
  - **Prompt Configuration Drawer**: Slide-over schema compiler equipped with toggles for JSON structure enforcement.
  - **Predefined System Schemas**: Ready-to-use schemas for `Product Reviews` (sentiment, score), `Resume Extractor` (skills, emails), and `Named Entity Classifier` (people, locations). Supports custom comma-separated key arrays.
  - **High-Fidelity Validation Pipeline**: Parses raw output, strips markdown formatting codeblocks, checks field presence, and computes parsing compliance accuracy rate.
  - **Structured UI Output Panel**: A specialized "Structured Output" tab in the output card displaying validation ticks, custom schema error warnings, and an interactive key-value properties grid.

#### **Phase 7: Live Multi-Model Tournament Engine (Completed)**
- **User Story**: As an AI practitioner, I want to input a single prompt and dispatch it concurrently to multiple live and mock engines side-by-side, watching their responses stream in real-time to compare speed, token efficiency, and content quality.
- **Features**:
  - **Parallel Dispatch Pipeline**: Dispatches concurrent async fetch requests to OpenAI, Google Gemini, and the Local Mock Simulator concurrently.
  - **Real-Time Tournament Feeds (`app/compare/page.tsx`)**: Side-by-side feed cards rendering outputs as they resolve in parallel.
  - **Comparative Dashboard**: Provides immediate indicators of generation speed, cost efficiency, token counts, and lexical quality for all participating engines in a unified row.

#### **Phase 8: Portfolio Presentation & AI Asset Polish (Completed)**
- **User Story**: As an engineer showing my project to hiring managers, I want high-end architectural flows, clear markdown documentation, and interactive asset screenshots so that the repository stands out instantly.
- **Features**:
  - **Master Architecture Diagrams**: Standardized Mermaid flows depicting tokenization cycles, logits math, and evaluation pipelines.
  - **High-Fidelity PNG Mockups**: Embedded screenshots in `public/` showing playground layouts, softmax math charts, and analytics dashboard pages.
  - **Professional Solutions Architect Documentation**: Fully polished `README.md` and codebase docs written in an advanced industry voice.

#### **Phase 9: AI Interview Preparation & Learning Hub (Enterprise Portfolio Polish) (Active)**
- **User Story**: As a technical candidate preparing for AI Engineering or LLM Infrastructure interviews, I want an active, gamified study suite and real-time interactive parameter math playground that simulates BPE tokenizer ratios, logit distributions, and nucleus cumulative summing boundaries to prepare for production-level system design loops.
- **Features**:
  - **Interactive Softmax & Sampling Simulation Arena**: Fully interactive local logit inputs (-5.0 to 10.0) for vocabulary tokens, dynamic Temperature ($0.0 \le T \le 2.0$) exponent calculations, Top-K/Top-P sorting with Retained/Pruned visual indicators, and renormalization steps.
  - **BPE vs. SentencePiece Tokenizer Scaling Visualizer**: An active character-to-token converter displaying average length representations (GPT cl100k ~4.0 chars/token vs Llama SentencePiece ~3.6 chars/token) and production token cost estimations.
  - **Dynamic Interview Prep Flashcard Console**: Interactive cards focusing on deep mathematical concepts (e.g. division-by-zero numerical bounds, logit bias formulas, temperature division before Softmax), toggling between Novice (analogy) and Principal Solutions Architect (rigor) views.
  - **Readiness Scoreboard Dashboard**: A client-side state widget computing and visualising the user's overall preparation readiness index in real-time (e.g., % Mastered).

---

## 4. Non-Functional Requirements (NFRs)

- **Performance**: Latency for mathematical simulations (Softmax, Top-K/Top-P filtering, tokenizer estimation) must be $< 50\text{ms}$ (fully client-side calculations).
- **Responsiveness**: Fully responsive layout optimized for Desktop ($1440\text{px}$ width standard comparison mode) and Tablet, with a graceful single-column layout on Mobile devices.
- **Accessibility & Design**: Beautiful glassmorphic design utilizing a unified color palette (dark theme default, deep slates, vibrant indigo gradients, and precise border highlights) to guarantee a visual "wow" factor.
- **Security**: Client API keys must never touch the server logs or be stored in plain text outside the user's browser local storage.

---

## 5. Success Criteria & Metrics

1. **Functional Completeness**: A user can adjust all key parameters, see the exact mathematical pipeline transformations, compare runs side-by-side, estimate token costs, and review flashcard drills.
2. **Visual Impact**: Interactive probability tables, dynamic chart recalculations, and visual boundaries that instantly clarify how probability distributions sharpen or flatten with slider changes.
3. **Engineering Standard**: Zero lint errors, full TypeScript type safety, unified model abstraction patterns, and clean code documentation.

