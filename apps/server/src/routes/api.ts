import { Router } from "express";
import { z } from "zod";
import {
  APPROVED_COMPONENT_REGISTRY,
  formSectionSchema,
  telemetryUpdatePayloadSchema,
  uiAdaptiveActivatePayloadSchema,
} from "@auragen/shared";
import type { AdaptiveUIAgent } from "../agents/adaptiveUiAgent.js";
import type { ServerConfig } from "../config/env.js";
import { validateAdaptiveCodeAST } from "../ast/astValidator.js";
import type { CognitiveFrictionEngine } from "../services/cognitiveFriction.js";
import type { WebSocketHub } from "../websocket/wsServer.js";

const simulateSchema = z.object({
  sessionId: z.string().min(1).max(80),
  level: z.enum(["low", "moderate", "high"]),
  section: formSectionSchema.optional().default("income"),
});

const validateAstBodySchema = z.object({
  code: z.string().min(1).max(20_000),
});

export function createApiRouter(deps: {
  cfg: ServerConfig;
  frictionEngine: CognitiveFrictionEngine;
  agent: AdaptiveUIAgent;
  getWsHub: () => WebSocketHub | null;
}): Router {
  const router = Router();
  const { cfg, frictionEngine, agent, getWsHub } = deps;

  router.get("/health", (_req, res) => {
    res.json({
      ok: true,
      service: "auragen-server",
      environment: cfg.nodeEnv,
      llmProvider: agent.getProviderName(),
      websocketPath: cfg.websocketPath,
      approvedComponents: APPROVED_COMPONENT_REGISTRY,
      timestamp: Date.now(),
    });
  });

  router.get("/telemetry/:sessionId", (req, res) => {
    const metrics = frictionEngine.getMetrics(req.params.sessionId);
    res.json({ ok: true, metrics });
  });

  router.post("/telemetry", (req, res) => {
    const parsed = telemetryUpdatePayloadSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: "Invalid telemetry payload",
        issues: parsed.error.issues,
      });
      return;
    }

    const metrics = frictionEngine.ingestTelemetry(parsed.data);
    getWsHub()?.broadcastToSession(parsed.data.sessionId, {
      event: "cognitive-load:update",
      payload: metrics,
    });
    res.json({ ok: true, metrics });
  });

  router.post("/telemetry/simulate", (req, res) => {
    const parsed = simulateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: "Invalid simulation payload",
        issues: parsed.error.issues,
      });
      return;
    }

    const metrics = frictionEngine.simulateLevel(
      parsed.data.sessionId,
      parsed.data.level,
      parsed.data.section,
    );

    getWsHub()?.broadcastToSession(parsed.data.sessionId, {
      event: "cognitive-load:update",
      payload: metrics,
    });

    res.json({ ok: true, metrics });
  });

  router.post("/telemetry/:sessionId/reset", (req, res) => {
    const metrics = frictionEngine.resetSession(req.params.sessionId);
    const hub = getWsHub();
    hub?.broadcastToSession(req.params.sessionId, {
      event: "cognitive-load:update",
      payload: metrics,
    });
    hub?.broadcastToSession(req.params.sessionId, {
      event: "ui:adaptive:reset",
      payload: { sessionId: req.params.sessionId, resetAt: Date.now() },
    });
    res.json({ ok: true, metrics });
  });

  router.post("/adaptive/generate", async (req, res, next) => {
    try {
      const simulateFailure = req.query.simulateFailure === "true";
      const bypassCache = req.query.bypassCache === "true";
      const parsed = uiAdaptiveActivatePayloadSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({
          ok: false,
          error: "Invalid adaptive generation payload",
          issues: parsed.error.issues,
        });
        return;
      }

      const metrics = frictionEngine.getMetrics(
        parsed.data.sessionId,
        parsed.data.currentSection,
      );

      const payload = await agent.generateAdaptiveUI(
        {
          targetSection: parsed.data.currentSection,
          metrics,
          completedSections: parsed.data.contextSummary.completedSections,
          errorFields: parsed.data.contextSummary.errorFields,
          filledFieldCount: parsed.data.contextSummary.filledFieldCount,
          monthlyIncomePreview: parsed.data.contextSummary.monthlyIncomePreview,
          monthlyExpensesPreview: parsed.data.contextSummary.monthlyExpensesPreview,
        },
        { bypassCache, simulateFailure },
      );

      res.json({ ok: true, generation: payload });
    } catch (err) {
      next(err);
    }
  });

  router.post("/ast/validate", (req, res) => {
    const parsed = validateAstBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: "Invalid AST validation request",
      });
      return;
    }

    const result = validateAdaptiveCodeAST(parsed.data.code);
    res.status(result.report.valid ? 200 : 422).json({
      ok: result.report.valid,
      report: result.report,
      sanitizedCode: result.sanitizedCode,
    });
  });

  return router;
}
