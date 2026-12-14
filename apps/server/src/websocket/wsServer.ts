import type { Server as HttpServer } from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import {
  clientToServerMessageSchema,
  type ServerToClientMessage,
  type UIAdaptiveActivatePayload,
} from "@auragen/shared";
import type { AdaptiveUIAgent } from "../agents/adaptiveUiAgent.js";
import type { ServerConfig } from "../config/env.js";
import type { CognitiveFrictionEngine } from "../services/cognitiveFriction.js";

export interface WebSocketHub {
  wss: WebSocketServer;
  broadcastToSession: (sessionId: string, msg: ServerToClientMessage) => void;
  close: () => Promise<void>;
}

function sendJson(ws: WebSocket, msg: ServerToClientMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(msg));
  }
}

export function attachWebSocketServer(
  httpServer: HttpServer,
  cfg: ServerConfig,
  frictionEngine: CognitiveFrictionEngine,
  agent: AdaptiveUIAgent,
): WebSocketHub {
  const wss = new WebSocketServer({
    server: httpServer,
    path: cfg.websocketPath,
    maxPayload: 64 * 1024,
  });

  const sessionSockets = new Map<string, Set<WebSocket>>();

  function registerSocket(sessionId: string, ws: WebSocket): void {
    let set = sessionSockets.get(sessionId);
    if (!set) {
      set = new Set<WebSocket>();
      sessionSockets.set(sessionId, set);
    }
    set.add(ws);
  }

  function unregisterSocket(ws: WebSocket): void {
    for (const [sessionId, set] of sessionSockets.entries()) {
      set.delete(ws);
      if (set.size === 0) {
        sessionSockets.delete(sessionId);
      }
    }
  }

  function broadcastToSession(sessionId: string, msg: ServerToClientMessage): void {
    const sockets = sessionSockets.get(sessionId);
    if (!sockets) return;
    for (const client of sockets) {
      sendJson(client, msg);
    }
  }

  async function triggerAdaptiveGeneration(
    payload: UIAdaptiveActivatePayload,
    cognitiveScore: number,
  ): Promise<void> {
    const targetSection = payload.currentSection;
    frictionEngine.markAdaptiveTriggered(payload.sessionId);

    broadcastToSession(payload.sessionId, {
      event: "ui:generation:start",
      payload: {
        sessionId: payload.sessionId,
        targetSection,
        cognitiveScore,
        startedAt: Date.now(),
      },
    });

    try {
      const metrics = frictionEngine.getMetrics(payload.sessionId, targetSection);
      const result = await agent.generateAdaptiveUI({
        targetSection,
        metrics,
        completedSections: payload.contextSummary.completedSections,
        errorFields: payload.contextSummary.errorFields,
        filledFieldCount: payload.contextSummary.filledFieldCount,
        monthlyIncomePreview: payload.contextSummary.monthlyIncomePreview,
        monthlyExpensesPreview: payload.contextSummary.monthlyExpensesPreview,
      });

      broadcastToSession(payload.sessionId, {
        event: "ui:generation:complete",
        payload: result,
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Adaptive UI generation failed.";
      broadcastToSession(payload.sessionId, {
        event: "ui:generation:error",
        payload: {
          sessionId: payload.sessionId,
          message,
        },
      });
    }
  }

  wss.on("connection", (ws) => {
    ws.on("message", async (rawData) => {
      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(rawData.toString("utf8"));
      } catch {
        sendJson(ws, {
          event: "ui:generation:error",
          payload: {
            sessionId: "unknown",
            message: "Malformed JSON payload.",
          },
        });
        return;
      }

      const validated = clientToServerMessageSchema.safeParse(parsedJson);
      if (!validated.success) {
        sendJson(ws, {
          event: "ui:generation:error",
          payload: {
            sessionId: "unknown",
            message: "Invalid WebSocket message schema.",
          },
        });
        return;
      }

      const msg = validated.data;
      registerSocket(msg.payload.sessionId, ws);

      if (msg.event === "telemetry:update") {
        const metrics = frictionEngine.ingestTelemetry(msg.payload);
        broadcastToSession(msg.payload.sessionId, {
          event: "cognitive-load:update",
          payload: metrics,
        });

        if (
          metrics.score >= cfg.cognitiveThresholdHigh &&
          frictionEngine.canAutoTrigger(msg.payload.sessionId, cfg.adaptationCooldownMs)
        ) {
          await triggerAdaptiveGeneration(
            {
              sessionId: msg.payload.sessionId,
              currentSection: metrics.difficultSection ?? msg.payload.currentSection,
              reason: "auto-friction",
              contextSummary: {
                completedSections: [],
                errorFields: msg.payload.errorFields,
                filledFieldCount: msg.payload.filledFields.length,
              },
            },
            metrics.score,
          );
        }
        return;
      }

      if (msg.event === "ui:adaptive:activate") {
        const metrics = frictionEngine.getMetrics(
          msg.payload.sessionId,
          msg.payload.currentSection,
        );
        await triggerAdaptiveGeneration(msg.payload, metrics.score);
        return;
      }

      if (msg.event === "ui:adaptive:reset") {
        const freshMetrics = frictionEngine.resetSession(msg.payload.sessionId);
        broadcastToSession(msg.payload.sessionId, {
          event: "cognitive-load:update",
          payload: freshMetrics,
        });
        broadcastToSession(msg.payload.sessionId, {
          event: "ui:adaptive:reset",
          payload: {
            sessionId: msg.payload.sessionId,
            resetAt: Date.now(),
          },
        });
      }
    });

    ws.on("close", () => {
      unregisterSocket(ws);
    });
  });

  return {
    wss,
    broadcastToSession,
    close: () =>
      new Promise<void>((resolve) => {
        for (const client of wss.clients) {
          client.terminate();
        }
        wss.close(() => resolve());
      }),
  };
}
