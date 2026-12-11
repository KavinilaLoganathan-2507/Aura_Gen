# Work Distribution & Branch Strategy

The AuraGen repository is structured into modular workspaces so four developers can collaborate cleanly on separate Git branches:

| Branch | Suggested Ownership | Primary Modules |
| --- | --- | --- |
| `Infra` | Monorepo Architecture, Shared Contracts, DevOps & Testing | Root `package.json`, `.env.example`, `packages/shared`, CI/lint/build verification, `docs/` |
| `frontend-ui` | SaaS Shell, Financial Dashboard & Multi-Section Form | `apps/web/src/components/{layout,dashboard,financial-form}`, `apps/web/src/app/{dashboard,application,transactions,settings}` |
| `ai-backend` | Express/WS Server, Cognitive Friction Engine & LangChain Agent | `apps/server/src/{config,services,agents,websocket,routes}` |
| `dyn-render` | Babel AST Security Validator, Dynamic Renderer & Wizard UX | `apps/server/src/ast`, `apps/web/src/components/{adaptive-ui,telemetry}`, `apps/web/src/app/{adaptive,monitor,demo}` |

### Team Information
- **Project Lead:** Kavinila Loganathan
- **Team Members:** [Member 2 Name], [Member 3 Name], [Member 4 Name]
- **Organization:** Infotact Solutions
- **Domain:** Generative AI
