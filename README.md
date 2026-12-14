# AuraGen - Self-Healing Generative UI via Cognitive Load

> *"An interface that adapts to the user, not the other way around."*

---

## Table of Contents

- [1. Project Introduction](#1-project-introduction)
- [2. Problem Statement](#2-problem-statement)
- [3. Project Objectives](#3-project-objectives)
- [4. Key Features & Implementation Status](#4-key-features--implementation-status)
- [5. Technology Stack](#5-technology-stack)
- [6. System Architecture](#6-system-architecture)
- [7. Project Folder Structure](#7-project-folder-structure)
- [8. Installation and Setup](#8-installation-and-setup)
- [9. Environment Variables](#9-environment-variables)
- [10. Application Workflow](#10-application-workflow)
- [11. Development Roadmap](#11-development-roadmap)
- [12. Security Considerations](#12-security-considerations)
- [13. Testing](#13-testing)
- [14. Screenshots & Demo Video](#14-screenshots--demo-video)
- [15. Future Enhancements](#15-future-enhancements)
- [16. Team Information & Contributors](#16-team-information--contributors)
- [17. Expected Outcome](#17-expected-outcome)

---

## 1. Project Introduction

**AuraGen** is an AI-powered adaptive user interface system designed to dynamically simplify complex interfaces based on real-time user interaction patterns.

Traditional applications rely on static interfaces. When users struggle with multi-section financial forms or dense dashboards, they are typically forced to read external instructions, search for help, or abandon the workflow altogether.

AuraGen addresses this limitation by detecting potential cognitive friction through client-side interaction telemetry and using Generative AI to synthesize simpler, context-aware user interfaces on demand. When a user encounters difficulty while completing a complex financial application form, AuraGen analyzes observable interaction signals, computes a **Cognitive Load Score**, and triggers an AI-powered UI adaptation pipeline—transforming the complex form into a guided, conversational, step-by-step wizard without requiring a full-page refresh.

> **Repository Status Note:** AuraGen is implemented on `main` as a full-stack TypeScript monorepo (`apps/web`, `apps/server`, `packages/shared`) with an institutional FinTech UI, working financial dashboard and application flows, WebSocket interaction telemetry, Babel AST validation, a configurable LangChain agent (`mock`, `openai`, `ollama`, `huggingface`), and automated Vitest test suites.

---

## 2. Problem Statement

Conventional user interfaces are static and lack the ability to automatically detect or respond to user interaction difficulties.

Users interacting with complex dashboards and multi-step financial forms frequently experience:

- **Repeated clicks** on unresponsive or confusing controls.
- **Hesitation** while interpreting or filling out unfamiliar fields.
- **Repeated validation errors** caused by unclear formatting or dense layouts.
- **Difficulty navigating** between multiple form sections.
- **Confusion** when completing multi-step financial workflows.

Conventional chatbot overlays often interrupt the user's primary workflow rather than improving the interface itself. AuraGen takes a different approach: **making the interface adapt to the user, rather than forcing the user to adapt to the interface.**

---

## 3. Project Objectives

- Develop an intelligent, adaptive user interface system for complex financial workflows.
- Monitor observable user interaction patterns in real time.
- Calculate a **Cognitive Load Score** from interaction telemetry signals.
- Integrate a Generative AI code/UI-definition generation pipeline via LangChain.
- Generate simplified, context-aware UI definitions tailored to the user's current form state.
- Validate all AI-generated outputs via AST parsing and security checks prior to rendering.
- Transform complex multi-section forms into conversational, step-by-step workflows without full-page reloads.
- Preserve all previously entered user form data seamlessly during UI transitions.
- Deliver a smooth, responsive, and accessible user experience.

> **Important Clarification:** The **Cognitive Load Score** is a **heuristic estimate** derived strictly from observable interaction signals (such as click patterns, hesitation duration, and validation errors). It is **not** a direct measurement of human emotions, psychological states, or neurological cognitive load.

---

## 4. Key Features & Implementation Status

The table below summarizes the planned capabilities of AuraGen alongside their current status in this repository:

| Feature | Description | Status |
| --- | --- | --- |
| **Next.js Financial SaaS Shell** | Minimal dashboard shell (`apps/web`) with Sidebar, TopNav, Overview, Transactions, Monitor, Adaptive Wizard, Demo, and Settings routes | Implemented |
| **Financial Dashboard** | Minimal financial overview displaying Total Balance, Monthly Income, Monthly Expenses, Savings Overview, and Recent Transactions (labeled sample data) | Implemented |
| **Financial Application Form** | 5-section form covering Personal Information, Employment Details, Income Details, Expense Details, and Financial Summary with Zod validation | Implemented |
| **Cognitive Friction Detection** | `useTelemetry` React hook + backend `CognitiveFrictionEngine` tracking velocity, hesitation, rage clicks, validation errors, field dwell, and section switches | Implemented |
| **AI-Powered UI Generation** | LangChain-based agent (`MockLLMProvider`, `OpenAICompatibleProvider`, `OllamaProvider`, `HuggingFaceRouterProvider`) with TTL caching and verified fallback | Implemented |
| **AST-Based Security Validation** | Babel AST parser/traverser (`@babel/parser`, `@babel/traverse`, `@babel/generator`) enforcing the Approved Component Registry and blocking unsafe patterns | Implemented |
| **Dynamic UI Rendering** | React allowlist renderer (`AdaptiveWizardRenderer`) with `next/dynamic`, `Suspense`, error boundary, and Framer Motion transitions | Implemented |
| **Conversational Wizard** | Step-by-step adaptive wizard preserving all entered values bidirectionally with "Return to Normal Form" support | Implemented |
| **Real-Time Communication** | Persistent WebSocket channel (`ws` + `useAdaptiveSocket`) with reconnect backoff and Zod schema validation | Implemented |

### Feature Details

#### Financial Dashboard *(Implemented)*
A clean, minimal financial dashboard (`/dashboard`) providing at-a-glance metrics:
- Total balance
- Monthly income
- Monthly expenses
- Savings overview
- Recent transactions (with dedicated `/transactions` ledger view)

#### Financial Application Form *(Implemented)*
A structured 5-section application form (`/application`) organized into:
- Personal information
- Employment details
- Income details
- Expense details
- Financial summary (with Zod schema validation)

#### Cognitive Friction Detection *(Implemented)*
A lightweight React telemetry hook (`useTelemetry`) and backend `CognitiveFrictionEngine` tracking observable interaction cues:
- Mouse velocity
- Hesitation duration
- Repeated clicks
- Rage-click patterns
- Form validation errors
- Time spent on individual form fields and section switches

#### AI-Powered UI Generation *(Implemented)*
A backend LangChain-based agent (`AdaptiveUIAgent`) that evaluates the user's current form section, partial inputs, and friction triggers to generate a simplified UI definition (with TTL caching and deterministic fallback).

#### AST-Based Security Validation *(Implemented)*
A server-side verification gate (`astValidator.ts`) that parses generated UI definitions into a Babel Abstract Syntax Tree (AST), enforces strict structural and allowlist rules, and blocks unsafe constructs before delivery.

#### Dynamic UI Rendering *(Implemented)*
A React-based dynamic renderer (`AdaptiveWizardRenderer`) that resolves validated UI definitions against the **Approved UI Component Registry** (`@auragen/shared`) and transitions smoothly via Framer Motion without a full-page reload.

#### Conversational Wizard *(Implemented)*
A focused, question-by-question adaptive mode (`/adaptive` and embedded inside `/application`) that guides users through remaining fields while retaining previously entered form state.

#### Real-Time Communication *(Implemented)*
Bidirectional WebSocket messaging (`ws` server + `useAdaptiveSocket` client hook) between the Next.js frontend and Node.js backend for low-latency telemetry ingestion and adaptive UI delivery.

---

## 5. Technology Stack

> **Note:** Versions listed for the frontend reflect the inspected `apps/web/package.json` on the `master` branch. Planned packages do not yet have locked versions and should be updated as each module is implemented. The configured LLM provider and model versions should likewise be updated to match the active deployment environment.

### Frontend
| Technology | Version / Spec | Status | Purpose |
| --- | --- | --- | --- |
| **Next.js** | `16.4.5` | Installed (`master`) | React framework and application routing |
| **React / React DOM** | `19.3.0` | Installed (`master`) | Component UI library |
| **TypeScript** | `^5` | Installed (`master`) | Static type safety |
| **Tailwind CSS** | `^4` (`@tailwindcss/turbopack` `^4`) | Installed (`master`) | Utility-first styling |
| **Framer Motion** | TBD | Planned | Smooth adaptive UI and wizard transitions |

### Backend
| Technology | Version / Spec | Status | Purpose |
| --- | --- | --- | --- |
| **Node.js** | LTS (recommended) | Planned (`apps/server`) | Server runtime |
| **Express.js** | TBD | Planned | REST API endpoints and middleware |
| **WebSockets** | TBD | Planned | Real-time telemetry and UI adaptation channel |

### Generative AI
| Technology | Version / Spec | Status | Purpose |
| --- | --- | --- | --- |
| **LangChain** | TBD | Planned | Prompt orchestration and code/UI-generation agent |
| **GPT-4o-compatible LLM Provider** | Configurable | Planned | Primary LLM inference for adaptive UI synthesis |
| **Ollama / Open-Source Models** | Configurable | Planned | Local or open-source LLM integration where configured |

### AST & Security
| Technology | Version / Spec | Status | Purpose |
| --- | --- | --- | --- |
| **Babel Parser** | TBD | Planned | Parsing generated UI definitions/code into an AST |
| **Babel Traverse** | TBD | Planned | Walking AST nodes to inspect identifiers and expressions |
| **Babel Generator** | TBD | Planned | Re-serializing validated AST output when required |
| **AST Security Validator** | Custom | Planned | Enforcing allowlists and blocking unsafe execution paths |

### Development & Tooling
| Technology | Version / Spec | Status | Purpose |
| --- | --- | --- | --- |
| **Git & GitHub** | — | Active | Version control (`main`, `master`, `frontend-ui`, `ai-backend`, `dyn-render`, `Infra`) |
| **ESLint** | `^9` (`eslint-config-next` `16.4.5`) | Installed (`master`) | Linting and code quality checks |
| **Prettier** | TBD | Planned | Consistent code formatting |
| **npm** | Included with Node.js | Active | Package management and script execution |

---

## 6. System Architecture

### Architectural Data Flow

AuraGen follows an event-driven, closed-loop adaptation pipeline:

1. **User** interacts with the **Next.js Frontend** containing the **Financial Dashboard and Application Form**.
2. A **React Telemetry Hook** observes interaction signals (hesitation, rage clicks, validation errors, field dwell time, mouse velocity).
3. Telemetry events stream over **WebSocket Communication** to the **Node.js Backend**.
4. The **Cognitive Friction Engine** computes a heuristic Cognitive Load Score and detects high-friction states.
5. When friction exceeds a threshold, the **LangChain Code-Generation Agent** queries the configured **LLM Provider** with sanitized form context.
6. The **Generated UI Definition** is passed through **Babel AST / Security Validation** to ensure structural safety and compliance.
7. Validated output is matched against the **Approved UI Component Registry**.
8. The **Dynamic React Renderer** mounts the **Adaptive Conversational Wizard** in place while preserving existing form state.

### Architecture Diagram

```mermaid
flowchart TD
    A[User] --> B[Next.js Frontend]
    B --> C[Financial Dashboard and Form]
    C --> D[React Telemetry Hook]
    D --> E[WebSocket Communication]
    E --> F[Node.js Backend]
    F --> G[Cognitive Friction Engine]
    G --> H[LangChain Code Generation Agent]
    H --> I[LLM Provider]
    I --> J[Generated UI Definition]
    J --> K[AST and Security Validation]
    K --> L[Approved Component Registry]
    L --> M[Dynamic React Renderer]
    M --> N[Adaptive Conversational Wizard]
```

---

## 7. Project Folder Structure

### Current Repository Structure (Inspected)

At present, the repository branches are at the initial setup stage:

- **`main`** (and feature branches `Infra`, `ai-backend`, `dyn-render`, `frontend-ui`):
  ```text
  Aura_Gen/
  └── README.md
  ```
- **`master`** (initial Next.js frontend scaffold):
  ```text
  Aura_Gen/
  ├── README.md
  └── apps/
      └── web/
          ├── public/
          ├── src/
          │   └── app/
          │       ├── favicon.ico
          │       ├── globals.css
          │       ├── layout.tsx
          │       └── page.tsx
          ├── .gitignore
          ├── AGENTS.md
          ├── eslint.config.mjs
          ├── next.config.ts
          ├── package-lock.json
          ├── package.json
          └── tsconfig.json
  ```

### Planned Target Repository Structure

As the frontend, backend, shared contracts, and documentation are built out across the active development sprints, the repository is structured to grow into the following layout:

```text
AuraGen/
├── apps/
│   ├── web/                        # Next.js frontend application
│   │   └── src/
│   │       ├── app/                # Next.js App Router pages and layouts
│   │       ├── components/         # Dashboard, financial form, wizard, and dynamic renderer
│   │       ├── hooks/              # React telemetry & WebSocket hooks
│   │       ├── services/           # Frontend API/WebSocket client services
│   │       ├── types/              # Frontend TypeScript interfaces
│   │       └── lib/                # Component registry & utility helpers
│   │
│   └── server/                     # Node.js + Express + WebSocket backend (Planned)
│       └── src/
│           ├── config/             # Environment and LLM provider configuration
│           ├── routes/             # Express HTTP routes
│           ├── controllers/        # Request handlers
│           ├── services/           # Cognitive Friction Engine & core services
│           ├── agents/             # LangChain code/UI-generation agents
│           ├── ast/                # Babel AST parser & security validators
│           ├── websocket/          # WebSocket server & event handlers
│           ├── middleware/         # Input validation & error middleware
│           └── tests/              # Backend unit & integration tests
│
├── packages/
│   └── shared/                     # Shared types, schemas, and telemetry contracts (Planned)
│
├── docs/                           # Architecture notes and evaluation docs (Planned)
├── README.md
├── .gitignore                      # Root gitignore (Planned)
└── .env.example                    # Environment variable template (Planned)
```

---

## 8. Installation and Setup

### Prerequisites

- **Node.js** (compatible LTS version, e.g., Node.js 20+ recommended for Next.js 16)
- **npm** (bundled with Node.js)
- **Git**
- **Configured LLM Provider** (e.g., an OpenAI/GPT-4o-compatible API key or local Ollama instance — required once live AI generation is connected)

### 1. Clone and Install (npm Workspaces)

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Aura_Gen
git checkout Infra
npm.cmd install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` (at the repository root or `apps/server/.env`). By default, `LLM_PROVIDER=mock` runs deterministically without external API keys.

### 3. Run Frontend & Backend

From the repository root (`Aura_Gen/`):

```bash
# Build shared contracts and start both server (:5000) and web (:3000)
npm.cmd run dev

# Or run individually:
npm.cmd run dev:server
npm.cmd run dev:web

# Verification commands:
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

> **Windows PowerShell Note:** If `npm.ps1` is blocked by execution policy, invoke `npm.cmd` (as shown above) or run from Command Prompt (`cmd.exe`).

---

## 9. Environment Variables

> **Note:** A `.env.example` file is **planned** and not yet present in the repository. When the backend and AI agent modules are added, create a `.env` file locally (never commit secrets or real API keys to version control).

### Planned `.env.example` Template

```env
PORT=5000
NODE_ENV=development
LLM_PROVIDER=
LLM_API_KEY=
LLM_MODEL=
FRONTEND_URL=http://localhost:3000
WEBSOCKET_PORT=5001
```

### Variable Reference

| Variable | Requirement | Default / Example | Description |
| --- | --- | --- | --- |
| `PORT` | Optional (falls back to default if configured) | `5000` | HTTP server port for the Node.js/Express backend |
| `NODE_ENV` | Optional | `development` | Application runtime environment (`development`, `production`, `test`) |
| `LLM_PROVIDER` | Required for live AI generation | e.g., `openai`, `ollama` | Target LLM provider identifier used by the LangChain agent |
| `LLM_API_KEY` | Required for cloud LLM providers; Optional for local Ollama | *(secret — never commit)* | Authentication key for the configured LLM provider |
| `LLM_MODEL` | Required for live AI generation | e.g., `gpt-4o` | Model identifier used for UI definition generation |
| `FRONTEND_URL` | Required in production / CORS setup | `http://localhost:3000` | Allowed frontend origin for CORS and WebSocket checks |
| `WEBSOCKET_PORT` | Optional (if separate from HTTP `PORT`) | `5001` | Port used by the WebSocket telemetry/adaptation server |

---

## 10. Application Workflow

Once fully implemented, the end-to-end runtime workflow operates as follows:

1. **Dashboard Entry:** User opens the AuraGen financial dashboard.
2. **Form Interaction:** User navigates to and begins filling out the multi-section financial application form.
3. **Telemetry Capture:** The React telemetry hook passively monitors interaction signals (hesitation, mouse velocity, rage clicks, repeated clicks, validation errors, field dwell time).
4. **Friction Scoring:** Telemetry events are sent via WebSocket to the backend, where the Cognitive Friction Engine calculates a heuristic Cognitive Load Score.
5. **Adaptation Trigger:** When the score crosses a defined friction threshold, the backend initiates an adaptive UI request.
6. **Context Analysis:** The LangChain agent inspects the active form section, error patterns, and non-sensitive structural context.
7. **UI Synthesis:** The LLM provider generates a simplified UI definition tailored to the user's current bottleneck.
8. **AST & Security Gate:** The generated definition is parsed and validated using Babel AST rules and checked against the approved component registry.
9. **Seamless Swap:** The frontend's Dynamic React Renderer mounts the approved adaptive interface without reloading the page.
10. **Guided Completion:** A conversational, step-by-step wizard walks the user through the remaining inputs one question at a time.
11. **State Preservation:** All information previously entered in the standard form is preserved and synchronized throughout the transition and completion.

---

## 11. Development Roadmap

### Week 1 — Foundation & Core Telemetry *(In Progress / Setup Started)*
- [x] Repository initialization and branch structure (`main`, `master`, `frontend-ui`, `ai-backend`, `dyn-render`, `Infra`)
- [x] Base Next.js + React + TypeScript + Tailwind CSS v4 scaffold (`apps/web` on `master`)
- [ ] Financial dashboard and multi-section financial application form
- [ ] React telemetry hook for interaction signal tracking
- [ ] WebSocket integration between frontend and backend
- [ ] LangChain code/UI-generation prompt pipeline

### Week 2 — AST Security & Dynamic Rendering *(Planned)*
- [ ] Babel AST parsing pipeline (`@babel/parser`, `@babel/traverse`, `@babel/generator`)
- [ ] Generated output validation rules and component allowlisting
- [ ] Dynamic UI rendering engine on the frontend
- [ ] Mid-project demonstration

### Week 3 — Context-Aware Adaptation & Wizard UX *(Planned)*
- [ ] Context-aware AI generation using active form state and error signals
- [ ] Bidirectional form-state preservation across standard and adaptive modes
- [ ] Conversational step-by-step wizard interface
- [ ] Smooth UI transitions powered by Framer Motion

### Week 4 — Hardening, Optimization & Final Delivery *(Planned)*
- [ ] Response and UI-definition caching
- [ ] Streaming generation support
- [ ] Performance optimization across telemetry and rendering
- [ ] Graceful fallback states when LLM/network is unavailable
- [ ] End-to-end testing and final demonstration

---

## 12. Security Considerations

Generating UI structures dynamically with AI introduces significant security risks if handled naively. AuraGen is designed around defense-in-depth principles:

- **Environment Variable Protection:** All API keys (`LLM_API_KEY`) and server secrets reside strictly in backend `.env` files excluded via `.gitignore` and are never exposed to the browser bundle.
- **Input Validation:** All REST endpoints validate and sanitize incoming payloads prior to processing.
- **WebSocket Payload Validation:** Incoming WebSocket telemetry messages and adaptation requests are schema-validated and rate-limited to prevent malformed payloads or flooding.
- **AI-Generated Output Validation:** Untrusted LLM outputs are never rendered or executed directly; every output must pass deterministic validation checks.
- **Babel Parsing Alone Is Not Sufficient:** Parsing generated JavaScript with Babel only verifies *syntactic validity*—it does **not** make generated JavaScript safe to run. AuraGen relies on strict AST traversal policies (blocking arbitrary imports, network calls, DOM escape hatches, and disallowed expressions) combined with declarative schema constraints.
- **Approved Component Registry:** The dynamic renderer only instantiates pre-built, audited React components registered in a strict allowlist.
- **No Unrestricted Dynamic Execution:** `eval()`, `new Function()`, and arbitrary execution of untrusted generated JavaScript are strictly prohibited.
- **Form Data Preservation & Protection:** Sensitive financial form values are preserved locally in controlled React state and are minimized/redacted when constructing prompts for external LLM providers.

---

## 13. Testing

### Current Test Status

Automated typechecks, ESLint checks, Vitest unit/integration/security suites, and production builds are configured across all three workspaces (`packages/shared`, `apps/server`, `web`):

```bash
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

Detailed documentation is available in [`docs/`](docs/setup-guide.md), including [System Architecture](docs/system-architecture.md), [API Documentation](docs/api-documentation.md), [WebSocket Events](docs/websocket-events.md), [Security Design](docs/security-design.md), and [Testing Report](docs/testing-report.md).

### Planned Testing Strategy

As modules are built, testing will cover the following layers:

- **Frontend Component Testing:** Verifying financial dashboard cards, form inputs, and conversational wizard steps.
- **Form Validation Testing:** Ensuring field-level and section-level validation rules behave consistently across standard and adaptive views.
- **Telemetry Calculation Testing:** Unit testing the Cognitive Load Score heuristics against synthetic interaction sequences (rage clicks, hesitation, errors).
- **WebSocket Integration Testing:** Validating real-time message delivery, reconnection behavior, and payload schema enforcement.
- **AI Generation Testing with Mock Providers:** Testing the LangChain agent deterministically using mocked LLM responses without requiring live API calls.
- **AST Security Testing:** Verifying that unsafe constructs (`eval`, `Function`, unauthorized imports, prototype access, XSS payloads) are reliably rejected by the AST validator.
- **Adaptive UI Rendering Testing:** Confirming approved UI definitions render accurately and preserve pre-filled form state during transitions.
- **End-to-End Workflow Testing:** Simulating a complete user journey from initial friction detection through conversational wizard completion.


---

## 15. Future Enhancements

- User-configurable sensitivity profiles and accessibility presets (e.g., high-contrast or screen-reader-optimized adaptive layouts).
- Multi-language conversational wizard localization.
- Offline/local-first adaptive templates for zero-latency fallback when LLM endpoints are unreachable.
- Analytics dashboard for UX teams to inspect anonymized friction hotspots across multi-step workflows.
- Support for additional domain workflows beyond financial applications (e.g., healthcare intake, insurance claims, enterprise onboarding).

---

## 16. Team Information & Contributors

| Role | Name |
| --- | --- |
| **Project Lead** | Kavinila Loganathan |
| Team Member | [Swayam Srivastava] |
| **Team Member** | [Member 3 Name] |
| **Team Member** | [Member 4 Name] |

- **Project Organization:** Infotact Solutions
- **Internship Domain:** Generative AI

### Contributors
> *Placeholder — Contributor details and module ownership will be updated as team members commit across feature branches.*

---

## 17. Expected Outcome

AuraGen aims to demonstrate an intelligent, self-healing user interface architecture capable of detecting potential interaction friction in real time and dynamically adapting its presentation to make complex tasks approachable and completion-friendly.

> **"An interface that adapts to the user, not the other way around."**
