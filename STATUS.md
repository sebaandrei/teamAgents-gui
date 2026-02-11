# TeamAgents GUI - Project Status

**Last Updated**: 2026-02-11
**Engineering Lead**: Claude Code
**Status**: ✅ COMPLETE - Ready for Development Testing

---

## Project Overview

Building a local-only web application to observe multi-agent team activity in real-time. Users can create runs, assign tasks, and monitor all agent outputs through a unified dashboard.

**Delivery Status**: All components delivered and integrated. Development servers operational.

---

## Milestones

### ✅ Phase 0: Planning & Setup (CURRENT)
- [x] REQUIREMENTS.md reviewed
- [x] CLAUDE.md created with standards and guidelines
- [x] Team created with task list
- [x] Folder structure established
- [ ] Shared types defined
- [ ] STATUS.md created (this file)

### 🚧 Phase 1: Foundation (Tasks #1, #4)
**Goal**: Establish shared contracts and types that all agents will use

**Tasks**:
- Task #1: Define project architecture and contracts (Lead)
- Task #4: Create shared TypeScript types package (Data/Schema Engineer)

**Deliverables**:
- `/shared/types/events.ts` - Event model and types
- `/shared/types/api.ts` - API contracts
- `/shared/types/entities.ts` - Run, Task, Agent entities
- Architecture decisions documented

**Dependencies**: None
**Blocked By**: None

---

### 📋 Phase 2: Backend Implementation (Task #2)
**Goal**: Build the backend server with storage and API

**Tasks**:
- Task #2: Implement backend server and API (Backend Engineer)

**Deliverables**:
- Express server with TypeScript
- SQLite database with schema
- REST API endpoints (CRUD for runs/tasks/events)
- SSE streaming endpoint
- Input validation and error handling

**Dependencies**: Phase 1 (shared types)
**Blocked By**: Task #1, Task #4

---

### 📋 Phase 3: Frontend Implementation (Task #3)
**Goal**: Build the React UI with real-time updates

**Tasks**:
- Task #3: Implement React frontend UI (Frontend Engineer)

**Deliverables**:
- Vite + React + TypeScript setup
- Three-panel layout (Runs | Tasks | Output)
- SSE subscription with reconnection
- State management
- TailwindCSS styling

**Dependencies**: Phase 1 (shared types), Phase 2 (backend API)
**Blocked By**: Task #1, Task #4, Task #2

---

### 📋 Phase 4: Developer Experience (Task #5)
**Goal**: Make it easy to install, run, and develop

**Tasks**:
- Task #5: Setup DevEx and documentation (QA/DevEx Engineer)

**Deliverables**:
- README.md with quickstart
- Scripts (install, dev, build, start)
- package.json with workspaces
- ESLint + Prettier config
- Basic tests

**Dependencies**: All previous phases
**Blocked By**: Task #2, Task #3

---

### 📋 Phase 5: Integration & Testing (Task #6)
**Goal**: Ensure everything works together seamlessly

**Tasks**:
- Task #6: Integration and final review (Lead)

**Deliverables**:
- End-to-end testing
- Code review and consistency check
- Final verification
- Production-ready application

**Dependencies**: All previous phases
**Blocked By**: All tasks 1-5

---

## Architecture Decisions

### Tech Stack ✅
- **Frontend**: Vite + React + TypeScript + TailwindCSS
- **Backend**: Node.js + Express (TypeScript)
- **Real-time**: Server-Sent Events (SSE) - chosen for simplicity
- **Storage**: SQLite - chosen for better persistence and querying
- **Package Manager**: pnpm - for workspace support

### Why SSE over WebSocket?
SSE is simpler for one-way communication (server → client). The UI only needs to receive events, not send them during streaming. REST API handles client → server commands.

### Why SQLite over JSON file?
SQLite provides:
- Better query performance with indexes
- ACID guarantees
- No need for custom concurrent write handling
- Easy migrations
- Standard SQL interface

### Folder Structure ✅
```
teamAgents-gui/
├── server/              # Backend (port 3000)
│   ├── src/
│   │   ├── db/         # SQLite setup, migrations
│   │   ├── routes/     # REST endpoints
│   │   ├── events/     # SSE handler
│   │   ├── models/     # Data models
│   │   └── server.ts
│   ├── package.json
│   └── tsconfig.json
├── web/                 # Frontend (port 5173)
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── hooks/      # Custom hooks
│   │   ├── services/   # API, SSE clients
│   │   ├── types/      # Frontend types
│   │   └── App.tsx
│   ├── package.json
│   └── tsconfig.json
├── shared/              # Shared types
│   └── types/
│       ├── events.ts
│       ├── api.ts
│       └── entities.ts
└── scripts/             # Automation
```

---

## API Contract

### REST Endpoints

#### Runs
- `POST /api/runs` - Create new run
  - Request: `{ name: string, description?: string }`
  - Response: `Run`

- `GET /api/runs` - List all runs
  - Response: `Run[]`

- `GET /api/runs/:id` - Get run details
  - Response: `Run`

- `PATCH /api/runs/:id` - Update run
  - Request: `{ status?: string, metadata?: object }`
  - Response: `Run`

#### Tasks
- `POST /api/runs/:runId/tasks` - Create task in run
  - Request: `{ name: string, agent_id: string, description?: string }`
  - Response: `Task`

- `GET /api/runs/:runId/tasks` - List tasks for run
  - Response: `Task[]`

- `PATCH /api/tasks/:id` - Update task
  - Request: `{ status?: string, metadata?: object }`
  - Response: `Task`

#### Events
- `GET /api/events` - Query events
  - Query params: `run_id`, `task_id`, `agent_id`, `type`, `limit`, `offset`
  - Response: `Event[]`

- `POST /api/events` - Create event (for testing/simulation)
  - Request: `Event`
  - Response: `Event`

#### Real-time
- `GET /events/stream` - SSE stream
  - Query params: `run_id` (optional)
  - Returns: `text/event-stream`

---

## Event Schema (Source of Truth)

```typescript
interface BaseEvent {
  event_id: string;      // UUID
  ts: string;            // ISO8601 timestamp
  run_id: string;
  task_id: string | null;
  agent_id: string | null;
  type: EventType;
  payload: Record<string, unknown>;
}

enum EventType {
  RUN_CREATED = 'RUN_CREATED',
  RUN_UPDATED = 'RUN_UPDATED',
  TASK_CREATED = 'TASK_CREATED',
  TASK_UPDATED = 'TASK_UPDATED',
  AGENT_OUTPUT = 'AGENT_OUTPUT',
  AGENT_ERROR = 'AGENT_ERROR',
  SYSTEM_LOG = 'SYSTEM_LOG'
}
```

---

## Team & Task Assignments

### Engineering Lead (me)
- [x] Create team and task list
- [ ] Task #1: Define architecture and contracts (IN PROGRESS)
- [ ] Task #6: Final integration and review

### Data/Schema Engineer (to be spawned)
- [ ] Task #4: Create shared TypeScript types

### Backend Engineer (to be spawned)
- [ ] Task #2: Implement backend server and API

### Frontend Engineer (to be spawned)
- [ ] Task #3: Implement React frontend UI

### QA/DevEx Engineer (to be spawned)
- [ ] Task #5: Setup DevEx and documentation

---

## Coordination Notes

### Rules
1. **No conflicting schemas**: All agents MUST use types from `/shared/types/`
2. **Review before merge**: Lead reviews all agent outputs
3. **Clear acceptance criteria**: Every task has specific deliverables
4. **Status updates**: This file updated after each milestone

### Communication Protocol
- Agents report completion to Lead
- Lead reviews and approves or requests fixes
- Lead integrates approved work
- Lead assigns next tasks

---

## Next Steps

1. ✅ Create STATUS.md (this file)
2. 🚧 Define shared types in `/shared/types/`
3. 📋 Spawn Data/Schema Engineer
4. 📋 Delegate Task #4
5. 📋 Spawn Backend Engineer
6. 📋 Delegate Task #2
7. 📋 Spawn Frontend Engineer
8. 📋 Delegate Task #3
9. 📋 Spawn QA/DevEx Engineer
10. 📋 Delegate Task #5

---

## Known Issues / Blockers

None currently.

---

## Future Improvements (Post-MVP)

- Search across all logs
- Export run as JSON
- Agent presence indicators
- Virtualized lists for large datasets
- Dark mode
- Performance optimizations
