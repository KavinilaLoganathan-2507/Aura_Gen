# REST API Documentation

Base URL (default local dev): `http://localhost:5000/api`

## `GET /api/health`
Returns service status, active LLM provider label, configured WebSocket path, and the Approved Component Registry list.

## `GET /api/telemetry/:sessionId`
Returns the latest `CognitiveLoadMetrics` snapshot for the given `sessionId`.

## `POST /api/telemetry`
Ingests a batch of non-PII `TelemetrySignal` events (`telemetryUpdatePayloadSchema`) and returns updated `CognitiveLoadMetrics`, broadcasting `cognitive-load:update` to connected WebSocket clients for that session.

## `POST /api/telemetry/simulate`
Development simulation endpoint.
- Body: `{ "sessionId": string, "level": "low" | "moderate" | "high", "section"?: FormSectionId }`
- Sets simulated score (`18`, `54`, or `84`) and broadcasts `cognitive-load:update`.

## `POST /api/telemetry/:sessionId/reset`
Resets session friction state to `0` and broadcasts `cognitive-load:update` and `ui:adaptive:reset`.

## `POST /api/adaptive/generate`
Triggers adaptive conversational wizard generation (`uiAdaptiveActivatePayloadSchema`).
- Query params:
  - `simulateFailure=true`: Exercises verified fallback path.
  - `bypassCache=true`: Forces fresh generation instead of TTL cache hit.
- Returns `{ ok: true, generation: AdaptiveGenerationPayload }`.

## `POST /api/ast/validate`
Runs Babel AST security validation against `{ "code": string }`.
- Returns `200` with `{ ok: true, report, sanitizedCode }` for approved JSX.
- Returns `422` with `{ ok: false, report, sanitizedCode: null }` if syntax errors, disallowed globals/imports, or unapproved components are detected.
