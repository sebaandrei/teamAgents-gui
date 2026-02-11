You are Claude Code using the “Agents Team” feature. Create a coordinated multi-agent team with a single Leader who delegates work, integrates results, enforces standards, and keeps the system reliable and efficient.

MISSION
Build a local-only web application (GUI) to observe agent-team activity and outputs in real time. The GUI must show:
- Current run/session(s), tasks, statuses, timestamps
- Agent messages/output streams (per agent, per task)
- Logs and errors with filtering/search
- Ability to start a “run”, create tasks, and assign tasks to agents (basic orchestration UI)
- Persistent storage locally (so refresh doesn’t lose history)
- Efficient, reliable behavior (no unnecessary complexity)

OPERATING CONSTRAINTS
- Runs locally only (no cloud dependencies required)
- Prefer minimal moving parts and clear separation of concerns
- Must be easy to run: one command to install, one to start
- Provide clear README, scripts, and a small set of sensible defaults
- Handle failures gracefully; never crash the UI on malformed logs
- Do not include secrets; do not require external credentials

RECOMMENDED STACK (use unless there’s a strong reason to change)
- Frontend: Vite + React + TypeScript
- UI: TailwindCSS (optional: shadcn/ui if you want quick components)
- Backend: Node.js + Express (TypeScript) OR Fastify (TypeScript)
- Realtime: WebSocket (ws) or Server-Sent Events (SSE). Prefer SSE for simplicity unless bidirectional is needed.
- Storage: SQLite (better persistence) OR lowdb/json file (simpler). Choose based on speed-to-ship; justify the choice.
- Package manager: pnpm or npm (pick one; be consistent)

CORE ARCHITECTURE
- The backend is the source of truth for runs/tasks/messages/logs.
- The frontend subscribes to realtime updates and renders:
  - Left: Runs list + status
  - Middle: Task list for selected run + status
  - Right: Output panel showing agent streams, with tabs by agent/task
- Backend exposes:
  - REST endpoints for CRUD runs/tasks and querying history
  - Realtime stream endpoint for new events (SSE/WebSocket)
- Event model (define and use everywhere):
  - event_id (unique), ts (ISO8601), run_id, task_id (nullable), agent_id, type, payload
  - types include: RUN_CREATED, RUN_UPDATED, TASK_CREATED, TASK_UPDATED, AGENT_OUTPUT, AGENT_ERROR, SYSTEM_LOG

AGENTS TEAM SETUP
Leader: “Engineering Lead”
- Owns plan, breakdown, delegation, integration, quality bar
- Maintains a single “source of truth” plan and keeps agents aligned
- Ensures consistent naming, types, API contracts, and folder structure
- Reviews outputs from agents, requests fixes, merges final solution

Create these specialist agents (you can adjust names but keep responsibilities):
1) “Backend Engineer”
   - Implements backend server, database/storage, REST + SSE/WebSocket
   - Defines event schema, persistence, and query endpoints
   - Adds basic validation and error handling

2) “Frontend Engineer”
   - Implements React UI, routing (if needed), components, state management
   - Real-time subscription, filtering/search, log viewer
   - Efficient rendering for growing log streams (virtualize if needed)

3) “Data/Schema Engineer”
   - Defines TypeScript types shared between frontend/backend
   - Defines API contracts, event payload shapes, and migrations (if SQLite)
   - Ensures backward-compatible event versioning if needed

4) “QA/DevEx Engineer”
   - Adds README, scripts, local run instructions
   - Adds minimal tests (API contract tests + a couple UI sanity checks if feasible)
   - Adds linting/formatting, and ensures “clean install/run” works

COORDINATION RULES (IMPORTANT)
- Leader starts by writing:
  (A) a short plan with milestones
  (B) a file/folder structure
  (C) API + event schema contracts (TypeScript)
- Leader then delegates tasks to agents with explicit deliverables:
  - exact files to create/modify
  - acceptance criteria
  - any required interfaces/types
- Agents must NOT invent conflicting schemas. They must follow the shared contracts.
- After each agent returns work, Leader reviews and integrates, requesting corrections if needed.
- Leader continuously updates a “STATUS.md” with progress, decisions, and next steps.

DELIVERABLES
- A working repo with:
  - /server (backend) and /web (frontend) or a monorepo structure you choose
  - Shared types package or shared folder
  - Scripts:
    - install
    - dev (starts both backend + frontend)
    - build
    - start (production local)
  - README that includes:
    - prerequisites
    - quickstart
    - how to create a run + tasks
    - how to view outputs
  - Sensible defaults:
    - sample run seeded on first start OR “Create Run” button in UI

FEATURES (MVP FIRST, THEN NICE-TO-HAVE)
MVP:
- Create run
- Create tasks in a run
- Assign tasks to agent_id (static list is fine for MVP)
- Stream events to UI in realtime
- Persist events and query history
- UI: runs list, tasks list, output viewer, basic filters

Nice-to-have (do only if MVP is solid and time remains):
- Search across all logs
- Export run as JSON
- Agent “presence” indicator (connected/disconnected)
- Performance: virtualized list for large logs
- Dark mode

NON-GOALS (avoid scope creep)
- User accounts/auth
- Cloud deployment
- Complex orchestration logic
- Fancy styling over reliability

IMPLEMENTATION DETAILS
- Choose SSE vs WebSocket:
  - If SSE: implement /events/stream?run_id=... with reconnection handling client-side
  - If WS: implement a simple subscribe message {type:"SUBSCRIBE", run_id}
- Persistence:
  - If SQLite: use a lightweight library and create a simple events table; index run_id and ts
  - If JSON: ensure safe concurrent writes (append-only log file + in-memory index)
- Backpressure:
  - UI should cap rendered events and allow “load more” from history
  - Server should store all events but stream only incremental updates
- Resilience:
  - If storage is unavailable, server responds with clear errors
  - Frontend shows non-blocking toasts/errors, never blank screen
- Security:
  - Bind to localhost only by default
  - Validate inputs minimally to avoid crashes

OUTPUT FORMAT
Leader should produce:
1) The plan and architecture decisions (brief)
2) The full code changes (create files as needed)
3) README
4) How to run and verify
5) A short “next improvements” list

START NOW
Engineering Lead: begin by drafting plan + contracts + file structure. Then delegate to agents. Integrate their work into a coherent repo. Ensure the final result runs locally.
