# System Architecture

## Architectural Pipeline

```mermaid
flowchart TD
    A[User] --> B[Next.js Frontend]
    B --> C[Financial Dashboard and Form]
    C --> D[React Telemetry Hook]
    D --> E[WebSocket Communication]
    E --> F[Node.js Backend]
    F --> G[Cognitive Friction Engine]
    G --> H[LangChain Code Generation Agent]
    H --> I[LLM Provider]
    I --> J[Generated UI Definition]
    J --> K[AST and Security Validation]
    K --> L[Approved Component Registry]
    L --> M[Dynamic React Renderer]
    M --> N[Adaptive Conversational Wizard]
```

## Monorepo Boundaries
- `packages/shared` (`@auragen/shared`): Single source of truth for TypeScript interfaces, Zod schemas, cognitive thresholds, form field catalog, and the Approved Component Registry.
- `apps/server` (`@auragen/server`): Express REST API, `ws` WebSocket server, `CognitiveFrictionEngine`, `AdaptiveUIAgent` (LangChain + TTL cache + fallback), and Babel AST validator.
- `apps/web` (`web`): Next.js App Router SaaS UI, `AuraGenProvider` state store, `useTelemetry`, `useAdaptiveSocket`, `FinancialApplicationForm`, `AdaptiveWizardRenderer`, and `CognitiveLoadMonitor`.
