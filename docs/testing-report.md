# Testing Report

## Automated Test Suites (Vitest)
All suites run locally using `npm.cmd run test`:

- **`packages/shared`** (`src/validators/form.test.ts`):
  - Cognitive load threshold classification (`0–39` low, `40–69` moderate, `70–100` high).
  - Monthly income, expense, remaining balance, and savings rate calculation.
  - Personal information Zod validation (including minimum-age check).
- **`apps/server`**:
  - `src/tests/cognitiveFriction.test.ts`: Rage clicks, validation errors, hesitation scoring, simulation mode, and session reset.
  - `src/tests/astValidator.test.ts`: Approves registry-compliant JSX; rejects `import`, `eval()`, `new Function()`, `window.localStorage`, `<script>`, and `dangerouslySetInnerHTML`.
  - `src/tests/adaptiveAgent.test.ts`: Verifies mock LangChain schema generation, TTL caching, and verified fallback on broken LLM JSON output.
  - `src/tests/websocketAndApi.test.ts`: Integration tests against live Express + `ws` server on ephemeral port (`/api/health`, `/api/ast/validate`, and WebSocket `telemetry:update` → `cognitive-load:update` → `ui:generation:start` → `ui:generation:complete`).
- **`apps/web`**:
  - `src/tests/useTelemetry.test.tsx`: Rage-click detection, validation error tracking, section-switch detection, and throttled batching.
  - `src/tests/adaptiveFlow.test.tsx`: Dashboard rendering, form validation, data preservation across standard form ↔ adaptive wizard, unapproved component blocking at render boundary, and full 5-section form submission.

## Static Verification
- `npm.cmd run typecheck`: TypeScript (`tsc --noEmit`) across `packages/shared`, `apps/server`, and `apps/web`.
- `npm.cmd run lint`: ESLint 9 (`eslint-config-next` 16.4.5) on `apps/web` and TypeScript checks on `apps/server`.
- `npm.cmd run build`: Shared build, server build, and Next.js 16 production build.
