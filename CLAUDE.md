# CLAUDE.md - TeamAgents GUI Project

## Project Overview

**TeamAgents GUI** is a local-only web application for observing and managing multi-agent team activity in real time. It provides a dashboard to monitor runs, tasks, agent outputs, and system logs with full persistence and real-time updates.

**Core Purpose**: Enable users to create runs, assign tasks to agents, and observe all agent activity through a unified interface without any cloud dependencies.

## Architecture Summary

### Tech Stack
- **Frontend**: Vite + React + TypeScript + TailwindCSS (+ optional shadcn/ui)
- **Backend**: Node.js + Express (TypeScript) or Fastify
- **Real-time**: Server-Sent Events (SSE) preferred for simplicity
- **Storage**: SQLite (recommended for better persistence)
- **Package Manager**: pnpm (consistency required)

### Project Structure
```
teamAgents-gui/
├── server/              # Backend service
│   ├── src/
│   │   ├── db/         # Database/storage layer
│   │   ├── routes/     # REST API endpoints
│   │   ├── events/     # SSE/WebSocket handlers
│   │   ├── models/     # Data models
│   │   └── server.ts   # Main entry point
│   └── package.json
├── web/                 # Frontend application
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── hooks/      # Custom React hooks
│   │   ├── services/   # API clients, SSE subscriptions
│   │   ├── types/      # Frontend-specific types
│   │   └── App.tsx
│   └── package.json
├── shared/              # Shared TypeScript types
│   └── types/
│       ├── events.ts   # Event schema definitions
│       ├── api.ts      # API contract types
│       └── entities.ts # Run, Task, Agent types
├── scripts/             # Automation scripts
│   ├── install.sh
│   ├── dev.sh
│   ├── build.sh
│   └── start.sh
├── README.md
├── REQUIREMENTS.md
└── CLAUDE.md (this file)
```

## Event Model (Source of Truth)

All events MUST follow this schema:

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

## Development Guidelines

### Code Standards

1. **TypeScript Strict Mode**: All code must use strict TypeScript
2. **No `any` types**: Use proper type definitions or `unknown` with type guards
3. **Error Handling**: Always handle errors gracefully; never crash the UI
4. **Consistent Naming**:
   - Files: kebab-case (`event-store.ts`)
   - Components: PascalCase (`TaskList.tsx`)
   - Functions/variables: camelCase (`createRun`)
   - Constants: UPPER_SNAKE_CASE (`MAX_EVENTS`)

5. **Import Order**:
   ```typescript
   // 1. External dependencies
   import React from 'react';
   // 2. Shared types
   import { Event } from '@shared/types';
   // 3. Local modules
   import { EventService } from './services';
   // 4. Relative imports
   import { Button } from '../components';
   ```

### Backend Guidelines

- **Single Source of Truth**: Backend owns all state for runs/tasks/events
- **Validation**: Validate all inputs; return clear error messages
- **REST Endpoints Required**:
  - `POST /api/runs` - Create a new run
  - `GET /api/runs` - List all runs
  - `GET /api/runs/:id` - Get run details
  - `POST /api/runs/:id/tasks` - Create task in run
  - `GET /api/runs/:id/tasks` - List tasks for run
  - `PATCH /api/tasks/:id` - Update task
  - `GET /api/events?run_id=...&task_id=...` - Query events
- **SSE Endpoint**: `GET /events/stream?run_id=...` with reconnection support
- **Storage**: Use SQLite with proper indexing on `run_id` and `ts`
- **Localhost Only**: Bind to `127.0.0.1` by default (security)

### Frontend Guidelines

- **Layout**: Three-panel design
  - Left: Runs list + status indicators
  - Middle: Tasks list for selected run
  - Right: Output panel with agent/task tabs
- **Real-time Updates**: Subscribe to SSE stream; handle reconnection automatically
- **Performance**:
  - Virtualize lists if >1000 events
  - Implement "load more" for history
  - Cap rendered events at 500 initially
- **Error Handling**: Show non-blocking toasts; never blank screens
- **State Management**: Use React Context or Zustand (keep it simple)

### Shared Types

- **Location**: All shared types in `/shared/types/`
- **Versioning**: Comment any breaking changes
- **Exports**: Use named exports only
- **No Logic**: Types only; no business logic in shared folder

## Team Coordination Rules

### Engineering Lead Responsibilities
1. Create and maintain the master plan in `STATUS.md`
2. Define all API contracts and event schemas before delegation
3. Review all agent outputs for consistency
4. Integrate work from all agents
5. Enforce naming conventions and folder structure
6. Ensure no conflicting schemas or duplicate code

### Agent Responsibilities

**Backend Engineer**:
- Implement server, database, REST API, and SSE
- Follow exact schemas defined by Lead
- Add validation and error handling
- Write API documentation

**Frontend Engineer**:
- Implement React UI, components, routing
- Subscribe to real-time events
- Implement filtering, search, log viewer
- Handle reconnection gracefully

**Data/Schema Engineer**:
- Define TypeScript types in `/shared/types/`
- Define API contracts
- Create database migrations (if SQLite)
- Ensure backward compatibility

**QA/DevEx Engineer**:
- Write README with quickstart
- Create install/dev/build/start scripts
- Add basic tests (API + UI sanity checks)
- Set up linting and formatting
- Verify clean install works

### Coordination Protocol

1. **Before Starting**: Leader writes plan + file structure + contracts
2. **Task Assignment**: Leader assigns with exact files and acceptance criteria
3. **No Schema Conflicts**: Agents MUST use shared types; no custom schemas
4. **Review Cycle**: Agents submit work → Leader reviews → Request fixes if needed
5. **Integration**: Leader merges all work into coherent repo
6. **Status Updates**: Leader updates `STATUS.md` after each milestone

## MVP Feature Checklist

### Must Have (MVP)
- [ ] Create run
- [ ] Create tasks within a run
- [ ] Assign tasks to agents (static agent list)
- [ ] Stream events to UI in real-time
- [ ] Persist all events to storage
- [ ] Query event history
- [ ] UI: Runs list with status
- [ ] UI: Tasks list for selected run
- [ ] UI: Output viewer with agent/task filters
- [ ] Basic event filtering (by agent, by task, by type)

### Nice to Have (Post-MVP)
- [ ] Search across all logs
- [ ] Export run as JSON
- [ ] Agent presence indicator
- [ ] Virtualized lists for large logs
- [ ] Dark mode toggle

## Testing Requirements

### Backend Tests
- API contract tests for all endpoints
- Event creation and storage tests
- SSE stream connection tests
- Error handling tests

### Frontend Tests
- Component rendering tests (Vitest + React Testing Library)
- SSE subscription and reconnection tests
- UI sanity checks (can create run, view tasks)

### Integration Tests
- End-to-end: Create run → Create task → View output
- Reconnection handling after server restart

## Scripts

All scripts must be in `/scripts/` and executable:

```bash
# Install dependencies
./scripts/install.sh    # runs pnpm install in all workspaces

# Development (hot reload)
./scripts/dev.sh        # starts backend + frontend in dev mode

# Build for production
./scripts/build.sh      # builds backend + frontend

# Start production build
./scripts/start.sh      # starts production server
```

## Common Commands

```bash
# Install
pnpm install

# Development
pnpm dev              # Start both backend and frontend

# Backend only
cd server && pnpm dev

# Frontend only
cd web && pnpm dev

# Build
pnpm build

# Lint
pnpm lint

# Format
pnpm format

# Test
pnpm test
```

## Non-Goals (Avoid Scope Creep)

- ❌ User accounts or authentication
- ❌ Cloud deployment
- ❌ Complex orchestration logic (keep it simple)
- ❌ Fancy styling over reliability
- ❌ Real-time collaboration features
- ❌ External API integrations

## Security Considerations

1. **Localhost Only**: Bind to `127.0.0.1` by default
2. **No Secrets**: Do not include credentials or tokens
3. **Input Validation**: Validate all inputs to prevent crashes
4. **No External Dependencies**: Must run completely offline
5. **Safe Storage**: Ensure concurrent writes are handled safely

## Performance Guidelines

1. **Backpressure Handling**:
   - Server stores all events but streams only new ones
   - UI caps rendered events (default 500, load more on demand)

2. **Efficient Rendering**:
   - Use React.memo for expensive components
   - Virtualize lists if >1000 items
   - Debounce search/filter inputs

3. **Database Optimization**:
   - Index `run_id`, `task_id`, and `ts` columns
   - Use prepared statements
   - Batch inserts when possible

## Failure Handling

1. **Storage Unavailable**: Return 503 with clear error message
2. **Invalid Event**: Log error but continue processing
3. **SSE Disconnect**: Frontend auto-reconnects with exponential backoff
4. **Malformed Input**: Return 400 with validation errors
5. **UI Errors**: Show toast notification; never blank screen

## Git Workflow

1. **Main Branch**: Always deployable
2. **Feature Branches**: `feature/description` or `agent/backend-api`
3. **Commit Messages**: Use conventional commits
   - `feat:` new feature
   - `fix:` bug fix
   - `docs:` documentation
   - `refactor:` code refactoring
   - `test:` tests
   - `chore:` tooling/scripts

## Definition of Done

A task is complete when:
1. ✅ Code follows all standards in this document
2. ✅ Types are properly defined (no `any`)
3. ✅ Error handling is implemented
4. ✅ Basic tests pass
5. ✅ Documentation is updated (README, inline comments)
6. ✅ Code has been reviewed by Engineering Lead
7. ✅ Integration with other components is verified
8. ✅ No console errors or warnings

## Running the Application

### First Time Setup
```bash
./scripts/install.sh
```

### Development Mode
```bash
./scripts/dev.sh
# Backend: http://localhost:3000
# Frontend: http://localhost:5173
```

### Production Build
```bash
./scripts/build.sh
./scripts/start.sh
# Access: http://localhost:3000
```

## Troubleshooting

### Backend won't start
- Check if port 3000 is available
- Verify SQLite database file permissions
- Check logs in `server/logs/`

### Frontend won't connect
- Verify backend is running on port 3000
- Check browser console for CORS errors
- Verify SSE endpoint is accessible

### Events not appearing
- Check SSE connection in Network tab
- Verify event format matches schema
- Check database for stored events

## Contact & Support

For issues or questions about this project, refer to REQUIREMENTS.md for the full specification or consult the Engineering Lead.

---

**Last Updated**: 2026-02-10
**Version**: 1.0.0
