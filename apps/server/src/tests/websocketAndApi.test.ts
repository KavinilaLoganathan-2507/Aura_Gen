import type { AddressInfo } from "node:net";
import request from "supertest";
import { WebSocket } from "ws";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { ServerToClientMessage } from "@auragen/shared";
import { config } from "../config/env.js";
import { createAuraGenServer } from "../index.js";

describe("REST API & WebSocket Integration", () => {
  const srv = createAuraGenServer({
    ...config,
    port: 0,
    llmProvider: "mock",
    adaptationCooldownMs: 100,
  });

  let baseUrl = "";
  let wsUrl = "";

  beforeAll(async () => {
    await new Promise<void>((resolve) => {
      srv.httpServer.listen(0, () => resolve());
    });
    const addr = srv.httpServer.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
    wsUrl = `ws://127.0.0.1:${addr.port}${config.websocketPath}`;
  });

  afterAll(async () => {
    await srv.wsHub.close();
    await new Promise<void>((resolve) => {
      srv.httpServer.close(() => resolve());
    });
  });

  it("returns health metadata and approved component registry", async () => {
    const res = await request(srv.app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.approvedComponents).toContain("WizardContainer");
  });

  it("rejects unsafe code via /api/ast/validate", async () => {
    const res = await request(srv.app)
      .post("/api/ast/validate")
      .send({ code: `eval("1+1"); <WizardContainer />` });
    expect(res.status).toBe(422);
    expect(res.body.ok).toBe(false);
  });

  it("streams telemetry over WebSocket and triggers adaptive UI generation on high friction", async () => {
    const ws = new WebSocket(wsUrl);
    await new Promise<void>((resolve, reject) => {
      ws.once("open", () => resolve());
      ws.once("error", reject);
    });

    const received: ServerToClientMessage[] = [];
    ws.on("message", (buf) => {
      received.push(JSON.parse(buf.toString("utf8")) as ServerToClientMessage);
    });

    const now = Date.now();
    ws.send(
      JSON.stringify({
        event: "telemetry:update",
        payload: {
          sessionId: "ws-int-1",
          currentSection: "income",
          filledFields: ["personal.fullName"],
          errorFields: ["monthlySalary", "annualIncome"],
          signals: [
            { id: "1", type: "rage_click", section: "income", fieldName: "monthlySalary", timestamp: now, clickCount: 4 },
            { id: "2", type: "rage_click", section: "income", fieldName: "monthlySalary", timestamp: now, clickCount: 3 },
            { id: "3", type: "validation_error", section: "income", fieldName: "monthlySalary", timestamp: now },
            { id: "4", type: "validation_error", section: "income", fieldName: "annualIncome", timestamp: now },
          ],
        },
      }),
    );

    await new Promise<void>((resolve, reject) => {
      const deadline = setTimeout(
        () => reject(new Error("Timed out waiting for ui:generation:complete")),
        4000,
      );
      const check = () => {
        if (received.some((m) => m.event === "ui:generation:complete")) {
          clearTimeout(deadline);
          resolve();
        } else {
          setTimeout(check, 40);
        }
      };
      check();
    });

    expect(received.some((m) => m.event === "cognitive-load:update")).toBe(true);
    expect(received.some((m) => m.event === "ui:generation:start")).toBe(true);
    const completeMsg = received.find((m) => m.event === "ui:generation:complete");
    expect(completeMsg).toBeDefined();

    ws.close();
  });
});
