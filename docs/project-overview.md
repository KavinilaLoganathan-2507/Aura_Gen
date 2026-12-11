# AuraGen — Project Overview

## 1. Summary
**AuraGen — Self-Healing Generative UI via Cognitive Load** is an adaptive financial web application prototype. Rather than presenting a static multi-section form to every user regardless of difficulty, AuraGen observes non-PII interaction signals, estimates a heuristic **Cognitive Load Score (0–100)**, and transforms dense form sections into a guided, conversational, step-by-step wizard without a full-page reload or loss of entered form data.

## 2. Core Objectives
- Build a clean, minimal financial SaaS dashboard and multi-section financial application form.
- Capture real-time interaction telemetry (`useTelemetry`) in throttled WebSocket batches.
- Compute a normalized heuristic Cognitive Load Score (`0–39` Low, `40–69` Moderate, `70–100` High).
- Synthesize simplified conversational wizard schemas via a configurable LangChain agent (`mock`, `openai`, `ollama`, `huggingface`).
- Enforce defense-in-depth AST & schema security validation before rendering adaptive components.
- Preserve 100% of previously entered form values during transitions between normal and adaptive modes.

> **Important Scope Note:** The Cognitive Load Score is a heuristic indicator derived strictly from observable UI interaction events—not a direct measurement of human emotions or mental state.
