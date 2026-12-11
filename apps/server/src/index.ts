import http from "node:http";
import express from "express";
import cors from "cors";
import { config, type ServerConfig } from "./config/env.js";
import { CognitiveFrictionEngine } from "./services/cognitiveFriction.js";
import { AdaptiveUIAgent } from "./agents/adaptiveUiAgent.js";
import { createApiRouter } from "./routes/api.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { attachWebSocketServer, type WebSocketHub } from "./websocket/wsServer.js";

export function createAuraGenServer(customCfg: ServerConfig = config) {
  const app = express();
  const frictionEngine = new CognitiveFrictionEngine();
  const agent = new AdaptiveUIAgent(customCfg);

  app.use(
    cors({
      origin: customCfg.frontendUrl,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "128kb" }));

  let wsHub: WebSocketHub | null = null;
  app.use(
    "/api",
    createApiRouter({
      cfg: customCfg,
      frictionEngine,
      agent,
      getWsHub: () => wsHub,
    }),
  );
  app.use(errorHandler);

  const httpServer = http.createServer(app);
  wsHub = attachWebSocketServer(httpServer, customCfg, frictionEngine, agent);

  return {
    app,
    httpServer,
    wsHub,
    frictionEngine,
    agent,
  };
}

// Start server when executed directly (avoid auto-listening during Vitest imports)
const isDirectRun =
  process.argv[1]?.endsWith("index.ts") || process.argv[1]?.endsWith("index.js");

if (isDirectRun) {
  const { httpServer } = createAuraGenServer(config);
  httpServer.listen(config.port, () => {
    console.log(
      `[AuraGen Server] HTTP & WebSocket (${config.websocketPath}) listening on http://localhost:${config.port} (provider=${config.llmProvider})`,
    );
  });
}
