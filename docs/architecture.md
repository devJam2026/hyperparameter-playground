# System Architecture & Design Document
## Project: Hyperparameter Playground

---

## 1. Architectural Overview & Data Flow

The Hyperparameter Playground is architected to separate **heavy, network-bound generation API calls** from **high-performance, client-side mathematical simulations**. This provides an uninterrupted learning experience while keeping server costs at zero.

### Data Flow Diagram

```mermaid
graph TD
    subgraph Client [Browser Client - Next.js / React]
        UI[Playground Dashboard]
        SL[Softmax & Sampling Lab]
        Store[LocalStorage Run History]
        
        UI -->|Save/Load Runs| Store
        SL -->|Compute Pipeline| MathUtils[lib/softmax & lib/sampling]
        MathUtils -->|Reactive Render| Charts[Recharts Probability Maps]
    end

    subgraph Server [Next.js API Routes]
        API[/api/generate]
        ProviderMngr[lib/providers/ProviderManager]
        GeminiProv[lib/providers/GeminiProvider]
        OpenAIProv[lib/providers/OpenAIProvider]
        OllamaProv[lib/providers/OllamaProvider]
        
        API --> ProviderMngr
        ProviderMngr --> GeminiProv
        ProviderMngr --> OpenAIProv
        ProviderMngr --> OllamaProv
    end

    subgraph ExternalServices [LLM API Providers]
        Google[Google Gemini API]
        OAI[OpenAI API]
        Ollama[Local Ollama Server]
    end

    UI -->|POST /api/generate| API
    GeminiProv -->|HTTPS| Google
    OpenAIProv -->|HTTPS| OAI
    OllamaProv -->|HTTP Localhost| Ollama
```

---

## 2. Standardized Interface Definitions

To ensure multi-model and multi-provider compatibility, all integrations implement strict TypeScript contracts.

### Hyperparameters Contract (`types/hyperparameters.ts`)

```typescript
export interface Hyperparameters {
  temperature: number;      // Range: [0.0, 2.0]
  topP: number;             // Range: [0.0, 1.0]
  topK?: number;            // Range: [1, 100] (Optional)
  maxTokens: number;        // Range: [50, 1000]
  frequencyPenalty?: number;// Range: [-2.0, 2.0] (Optional)
  presencePenalty?: number; // Range: [-2.0, 2.0] (Optional)
  stopSequences?: string[]; // Stop triggers (Optional)
  seed?: number;            // Random seed for determinism (Optional)
}
```

### Provider Integration Interface (`lib/providers/providerTypes.ts`)

```typescript
import { Hyperparameters } from '@/types/hyperparameters';

export interface GenerateInput {
  prompt: string;
  systemPrompt?: string;
  model: string;
  hyperparameters: Hyperparameters;
  clientApiKey?: string; // Optional client-supplied key override
}

export interface UsageMetadata {
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
}

export interface GenerateOutput {
  output: string;
  usage: UsageMetadata;
  latencyMs: number;
  modelUsed: string;
  providerUsed: string;
  costEstimate?: number;
}

export interface ModelProvider {
  id: string;
  name: string;
  generate(input: GenerateInput): Promise<GenerateOutput>;
}
```

### Run History Entity (`types/generation.ts`)

```typescript
import { Hyperparameters } from '@/types/hyperparameters';
import { GenerateOutput } from '@/lib/providers/providerTypes';

export interface GenerationRun {
  id: string;
  prompt: string;
  systemPrompt?: string;
  model: string;
  hyperparameters: Hyperparameters;
  response: GenerateOutput;
  isFavorite: boolean;
  name?: string; // Custom label given by user
  createdAt: string; // ISO timestamp
}
```

---

## 3. Architectural Decision Records (ADRs)

### ADR-001: Tech Stack Choice (Next.js, TypeScript, Tailwind, shadcn/ui)

- **Context**: The application needs to support API routing to bypass CORS restrictions for LLM providers, while maintaining a highly structured, components-driven UI with fluid charts.
- **Decision**: Adopt **Next.js (App Router)** with **TypeScript** and **Tailwind CSS**.
- **Rationale**:
  - Next.js provides a unified React environment with integrated server-side routes (`/api/*`) to handle keys and proxy API requests.
  - TypeScript ensures compile-time contract enforcement on input parameters.
  - Tailwind CSS combined with `shadcn/ui` gives full aesthetic control with customizable UI foundations (e.g., custom slider overrides, dark-mode styling primitives, layout columns).

---

### ADR-002: Math Visualizer Execution Pattern

- **Context**: The Softmax Lab and Token Sampling Pipeline Visualizer need to dynamically re-render calculations at $60\text{fps}$ as sliders move. Running these mathematical operations on the server side would create massive network latency bottleneck.
- **Decision**: Perform all Softmax, Top-k filtering, and Top-p cumulative sum arithmetic **fully on the client side** using specialized vanilla TypeScript math helpers.
- **Rationale**:
  - Client-side computation provides instantaneous ($< 2\text{ms}$) updates as parameters slide, creating an incredibly satisfying, highly responsive UX.
  - Zero server load for learning visualizations.
  - Formulas are highly auditable, allowing users to review the exact logic directly in the open-source frontend codebase.

---

### ADR-003: Provider Abstraction Layer

- **Context**: Different providers have slightly different SDK interfaces (Google Gen AI vs. OpenAI Node library). Coupling the UI directly to a single provider prevents adding local model targets (Ollama) or backup providers.
- **Decision**: Define a common interface (`ModelProvider`) and implement a dynamic factory router pattern.
- **Rationale**:
  - New providers can be added without modifying the React layouts.
  - Handles fallback behavior and API schema mapping in isolated wrapper modules.

---

### ADR-004: Key Security & Cost Control Strategy

- **Context**: Deploying the portfolio demo on a public website (e.g., Vercel) runs the risk of API key depletion or malicious abuse.
- **Decision**: Implement a **Dual-Key Strategy**:
  - The server defaults to the developer's hosted key (if configured and limits are safe).
  - The UI provides a "Settings Gear" modal that allows users to supply their own API keys (saved strictly in browser local memory).
  - If a user key is supplied, it is forwarded in request headers and used by the Next.js API router, protecting the host from API cost liability.
