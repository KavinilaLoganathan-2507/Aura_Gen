# Security Design

## Core Principle: Parsing Is Not Sandboxing
Parsing LLM-generated JavaScript with Babel verifies only **syntactic validity**—it does not make arbitrary JavaScript safe to execute. AuraGen enforces defense-in-depth so untrusted code is never executed:

1. **Declarative JSON Schema Rendering (No `eval` / `new Function`):**
   - The LangChain agent outputs a strict JSON `AdaptiveUISchema` validated with `adaptiveUISchemaValidator` (Zod).
   - The frontend `AdaptiveWizardRenderer` maps `component` tags strictly against `APPROVED_COMPONENT_SET` (`WizardContainer`, `WizardStep`, `QuestionPrompt`, `TextInput`, `NumberInput`, `CurrencyInput`, `SelectInput`, `SummaryCard`, `HelperBanner`, `ActionRow`).
   - Unrecognized component types are blocked at render time.

2. **Babel AST Static Verification (`apps/server/src/ast/astValidator.ts`):**
   - Declarative JSX previews and `/api/ast/validate` submissions are parsed with `@babel/parser` and traversed with `@babel/traverse`.
   - Rejects `ImportDeclaration`, `dynamic import()`, `eval()`, `new Function()`, dangerous identifiers (`window`, `document`, `globalThis`, `process`, `require`, `fetch`, `XMLHttpRequest`, `WebSocket`, `localStorage`, `sessionStorage`, `__proto__`, `constructor`, `prototype`), `dangerouslySetInnerHTML`, `JSXMemberExpression`, and any JSX element outside `APPROVED_COMPONENT_SET`.

3. **Data Minimization & Environment Hygiene:**
   - Telemetry batches contain interaction timing/error keys—not raw PII (`fullName`, `email`, `phone`, `residentialAddress`).
   - All API keys (`LLM_API_KEY`) stay exclusively on the backend via `.env` (gitignored).
   - WebSocket payloads are capped at `64 KB` and schema-validated before processing.
