# Module Documentation

## Shared Package (`packages/shared`)
- `src/types/`: Contracts for `FinancialApplicationData`, `TelemetrySignal`, `CognitiveLoadMetrics`, `AdaptiveUISchema`, `ASTValidationReport`, and WebSocket events.
- `src/constants/`: `COGNITIVE_THRESHOLDS`, `TELEMETRY_WEIGHTS`, `APPROVED_COMPONENT_REGISTRY`, and `FORM_FIELDS_CATALOG`.
- `src/validators/`: Zod schemas for all 5 form sections, incoming telemetry/WebSocket payloads, and `adaptiveUISchemaValidator`.

## Backend (`apps/server`)
- `src/config/env.ts`: Environment loader supporting `mock`, `openai`, `ollama`, and `huggingface`.
- `src/services/cognitiveFriction.ts`: Rolling-window heuristic scorer (`0–100`), section/field attribution, cooldown tracking, and dev simulation mode.
- `src/services/cache.ts`: TTL + in-flight deduplication cache for adaptive UI generation.
- `src/agents/adaptiveUiPrompt.ts`: Design-system-constrained prompt builder with redacted context.
- `src/agents/llmProvider.ts`: Configurable provider factory (`MockLLMProvider`, `OpenAICompatibleProvider`, `OllamaProvider`, `HuggingFaceRouterProvider`).
- `src/agents/adaptiveUiAgent.ts`: Orchestrates timeouts, JSON extraction, Zod validation, AST preview check, caching, and verified fallback generation.
- `src/ast/astValidator.ts`: Babel Parser + Traverse + Generator validator enforcing the Approved Component Registry and blocking unsafe constructs.
- `src/websocket/wsServer.ts`: Real-time session-scoped WebSocket hub.
- `src/routes/api.ts`: REST endpoints for health, telemetry, simulation, generation, reset, and AST validation.

## Frontend (`apps/web`)
- `src/context/AuraGenContext.tsx`: Preserves form state across routes and adaptive transitions; coordinates WebSocket and REST fallback.
- `src/hooks/useTelemetry.ts`: Throttled telemetry collector (mouse velocity, hesitation, rage clicks, field dwell, validation errors, section switches).
- `src/hooks/useAdaptiveSocket.ts`: Single persistent WebSocket client with exponential backoff.
- `src/components/financial-form/FinancialApplicationForm.tsx`: 5-section validated form with progress & review confirmation.
- `src/components/adaptive-ui/AdaptiveWizardRenderer.tsx`: Dynamic allowlist renderer with Framer Motion transitions and AST inspection panel.
- `src/components/telemetry/CognitiveLoadMonitor.tsx`: Live telemetry dashboard and simulation controls.
