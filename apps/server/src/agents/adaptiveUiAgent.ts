import crypto from "node:crypto";
import {
  adaptiveUISchemaValidator,
  type AdaptiveGenerationPayload,
  type AdaptiveUISchema,
} from "@auragen/shared";
import { config, type ServerConfig } from "../config/env.js";
import {
  renderSchemaToDeclarativeJsx,
  validateAdaptiveCodeAST,
} from "../ast/astValidator.js";
import { AdaptiveUICache } from "../services/cache.js";
import type { GenerationContextInput } from "./adaptiveUiPrompt.js";
import {
  buildDeterministicAdaptiveSchema,
  createLLMProvider,
  type AdaptiveLLMProvider,
} from "./llmProvider.js";

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fenceStripped = trimmed
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");

  try {
    return JSON.parse(fenceStripped);
  } catch {
    const start = fenceStripped.indexOf("{");
    const end = fenceStripped.lastIndexOf("}");
    if (start !== -1 && end > start) {
      return JSON.parse(fenceStripped.slice(start, end + 1));
    }
    throw new Error("LLM response did not contain valid JSON.");
  }
}

export class AdaptiveUIAgent {
  private readonly provider: AdaptiveLLMProvider;
  private readonly cache: AdaptiveUICache<AdaptiveGenerationPayload>;

  constructor(
    private readonly cfg: ServerConfig = config,
    customProvider?: AdaptiveLLMProvider,
  ) {
    this.provider = customProvider ?? createLLMProvider(cfg);
    this.cache = new AdaptiveUICache<AdaptiveGenerationPayload>(cfg.aiCacheTtlMs);
  }

  public getProviderName(): string {
    return this.provider.name;
  }

  public clearCache(): void {
    this.cache.clear();
  }

  public async generateAdaptiveUI(
    ctx: GenerationContextInput,
    options?: { bypassCache?: boolean; simulateFailure?: boolean },
  ): Promise<AdaptiveGenerationPayload> {
    const cacheKey = `${this.provider.name}:${ctx.targetSection}:${[...ctx.errorFields].sort().join(",")}`;

    if (options?.simulateFailure) {
      return this.buildFallbackPayload(
        ctx,
        "Simulated AI generation failure — using verified fallback wizard.",
        0,
      );
    }

    if (options?.bypassCache) {
      const { value } = await this.executeGeneration(ctx);
      return value;
    }

    const { value, cached } = await this.cache.getOrCompute(cacheKey, () =>
      this.executeGeneration(ctx),
    );

    if (cached) {
      return {
        ...value,
        cached: true,
        latencyMs: 1,
      };
    }

    return value;
  }

  private async executeGeneration(
    ctx: GenerationContextInput,
  ): Promise<{ value: AdaptiveGenerationPayload; cacheable: boolean }> {
    const startedAt = Date.now();
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      this.cfg.aiGenerationTimeoutMs,
    );

    try {
      const llmResult = await this.provider.generate(ctx, controller.signal);
      const parsedJson = extractJsonObject(llmResult.rawJsonText);
      const validated = adaptiveUISchemaValidator.safeParse(parsedJson);

      if (!validated.success) {
        const reason = validated.error.issues.map((i) => i.message).join("; ");
        return {
          value: this.buildFallbackPayload(
            ctx,
            `Schema validation failed (${reason}) — fell back to verified wizard.`,
            Date.now() - startedAt,
          ),
          cacheable: false,
        };
      }

      const schema: AdaptiveUISchema = validated.data;
      const jsxPreview = renderSchemaToDeclarativeJsx(schema);
      const astCheck = validateAdaptiveCodeAST(jsxPreview);

      if (!astCheck.report.valid || !astCheck.sanitizedCode) {
        return {
          value: this.buildFallbackPayload(
            ctx,
            `AST security check rejected generated output (${astCheck.report.errors.join("; ")}).`,
            Date.now() - startedAt,
          ),
          cacheable: false,
        };
      }

      return {
        value: {
          generationId: crypto.randomUUID(),
          schema,
          generatedCodePreview: astCheck.sanitizedCode,
          astReport: astCheck.report,
          provider: llmResult.providerLabel,
          latencyMs: Date.now() - startedAt,
          cached: false,
          isFallback: false,
          generatedAt: Date.now(),
        },
        cacheable: true,
      };
    } catch (err) {
      const reason = err instanceof Error ? err.message : "Unknown LLM error";
      return {
        value: this.buildFallbackPayload(
          ctx,
          `LLM generation unavailable (${reason}) — using verified fallback wizard.`,
          Date.now() - startedAt,
        ),
        cacheable: false,
      };
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private buildFallbackPayload(
    ctx: GenerationContextInput,
    note: string,
    elapsedMs: number,
  ): AdaptiveGenerationPayload {
    const schema = buildDeterministicAdaptiveSchema(ctx);
    schema.detectedIssue = note;
    const jsxPreview = renderSchemaToDeclarativeJsx(schema);
    const astCheck = validateAdaptiveCodeAST(jsxPreview);

    return {
      generationId: crypto.randomUUID(),
      schema,
      generatedCodePreview: astCheck.sanitizedCode ?? jsxPreview,
      astReport: astCheck.report,
      provider: "verified-fallback",
      latencyMs: elapsedMs,
      cached: false,
      isFallback: true,
      generatedAt: Date.now(),
    };
  }
}
