# WebSocket Event Specification

Default Endpoint: `ws://localhost:5000/ws` (configurable via `WEBSOCKET_PATH` / `NEXT_PUBLIC_WS_URL`).

All frames are JSON-encoded `{ event, payload }` objects validated with Zod on the server (`clientToServerMessageSchema`). Maximum payload size is `64 KB`.

## Client → Server Events

### `telemetry:update`
Sent in throttled batches (~900ms interval) by `useTelemetry`. Never transmits raw personal or financial field values—only field presence/error flags and interaction signals.

### `ui:adaptive:activate`
Requests adaptive conversational wizard generation for `currentSection` with a redacted `contextSummary` (`completedSections`, `errorFields`, `filledFieldCount`, optional numeric totals preview).

### `ui:adaptive:reset`
Resets session cognitive score and clears active adaptive mode.

## Server → Client Events

### `cognitive-load:update`
Broadcasts updated `CognitiveLoadMetrics` (`score`, `level`, `difficultSection`, `difficultField`, `eventCount`, `breakdown`, `recentSignals`, `adaptiveRecommended`).

### `ui:generation:start`
Notifies client when AI UI generation begins (`targetSection`, `cognitiveScore`, `startedAt`).

### `ui:generation:complete`
Delivers `AdaptiveGenerationPayload` containing the Zod-validated `AdaptiveUISchema`, AST validation report, declarative JSX preview, provider metadata, latency, and cache/fallback flags.

### `ui:generation:error`
Delivered when incoming WebSocket payloads fail validation or generation encounters an unhandled error.

### `ui:adaptive:reset`
Confirms session reset (`sessionId`, `resetAt`).
