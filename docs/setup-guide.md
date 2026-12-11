# Setup & Demo Guide

## Prerequisites
- **Node.js** >= 20 LTS (verified on `v24.19.0`)
- **npm** (verified on `11.17.0`; on Windows PowerShell, use `npm.cmd` if `.ps1` execution is restricted)
- **Git**

## 1. Install Dependencies
From the repository root (`Aura_Gen/`):
```bash
npm.cmd install
npm.cmd run build:shared
```

## 2. Configure Environment Variables
Copy `.env.example` to `.env` (at the repository root or `apps/server/.env`).
- Out of the box, `LLM_PROVIDER=mock` runs deterministically without external API keys.
- To enable OpenAI / GPT-4o-compatible inference, set `LLM_PROVIDER=openai`, `LLM_API_KEY=<your-key>`, and `LLM_MODEL=gpt-4o-mini`.
- To enable local Ollama inference, set `LLM_PROVIDER=ollama`, `OLLAMA_BASE_URL=http://localhost:11434`, and `LLM_MODEL=llama3.1`.

## 3. Run Development Servers
Start both the Express/WebSocket backend (`http://localhost:5000`) and Next.js frontend (`http://localhost:3000`):
```bash
npm.cmd run dev
```
Or run them individually:
```bash
npm.cmd run dev:server
npm.cmd run dev:web
```

## 4. Verification Commands
```bash
npm.cmd run typecheck
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

## 5. Reviewer Demo Walkthrough
1. Open `http://localhost:3000/dashboard` to view the financial overview (sample data).
2. Navigate to **Demo & Testing** (`/demo`) or **Financial Application** (`/application`).
3. Enter sample fields in Personal Information, then click **Simulate Hesitation**, **Simulate Rage Clicks**, or **Trigger Validation Error** (or repeatedly click an invalid field).
4. Watch the Cognitive Load Score cross `70/100` (`high` friction) and trigger the **Adaptive Conversational Wizard**.
5. Verify that previously entered values remain preserved, inspect the **AST Validation** panel, and click **Return to Normal Form** to confirm bidirectional state preservation.
