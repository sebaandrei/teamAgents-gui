# TeamAgents GUI

A local-only web application for observing and managing multi-agent team activity in real-time. Monitor runs, tasks, agent outputs, and system logs through a unified dashboard with full persistence and real-time updates.

## Features

- **Real-time Monitoring**: Watch agent activity as it happens via Server-Sent Events (SSE)
- **Run Management**: Create and manage agent runs with task assignments
- **Task Tracking**: Assign tasks to agents and monitor their progress
- **Event History**: Full persistence of all events with SQLite
- **Local-First**: Runs completely offline, no cloud dependencies
- **Three-Panel Layout**: Intuitive interface with runs, tasks, and output panels

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **pnpm** (v8 or higher) - [Install Guide](https://pnpm.io/installation)

### Installing pnpm

```bash
# Using npm
npm install -g pnpm

# Using Homebrew (macOS)
brew install pnpm
```

## Quick Start

### One-Command Install

```bash
./scripts/install.sh
```

This will install all dependencies for the backend, frontend, and shared packages.

### One-Command Development

```bash
./scripts/dev.sh
```

This starts both the backend and frontend in development mode with hot-reload:
- **Backend**: http://localhost:3000
- **Frontend**: http://localhost:5173

Press `Ctrl+C` to stop both servers.

## Available Scripts

All scripts are located in the `/scripts/` directory and are executable:

| Script | Description |
|--------|-------------|
| `./scripts/install.sh` | Install all dependencies across workspaces |
| `./scripts/dev.sh` | Start development servers with hot-reload |
| `./scripts/build.sh` | Build both backend and frontend for production |
| `./scripts/start.sh` | Start the production server |

### Root Commands (via pnpm)

```bash
# Install dependencies (alternative to install.sh)
pnpm install

# Development mode (alternative to dev.sh)
pnpm dev

# Build for production (alternative to build.sh)
pnpm build

# Start production server (alternative to start.sh)
pnpm start

# Lint all packages
pnpm lint

# Format all code
pnpm format

# Run tests (when implemented)
pnpm test

# Clean all node_modules and build artifacts
pnpm clean
```

## Project Structure

```
teamAgents-gui/
├── server/              # Backend (Express + TypeScript)
│   ├── src/
│   │   ├── db/         # SQLite database and migrations
│   │   ├── routes/     # REST API endpoints
│   │   ├── events/     # SSE event streaming
│   │   ├── models/     # Data models
│   │   └── server.ts   # Main entry point
│   ├── package.json
│   └── tsconfig.json
├── web/                 # Frontend (Vite + React + TypeScript)
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── hooks/      # Custom React hooks
│   │   ├── services/   # API and SSE clients
│   │   ├── types/      # Frontend types
│   │   └── App.tsx
│   ├── package.json
│   └── tsconfig.json
├── shared/              # Shared TypeScript types
│   └── types/
│       ├── events.ts   # Event schema
│       ├── api.ts      # API contracts
│       └── entities.ts # Run, Task, Agent types
├── scripts/             # Automation scripts
│   ├── install.sh
│   ├── dev.sh
│   ├── build.sh
│   └── start.sh
├── package.json         # Root workspace config
├── pnpm-workspace.yaml
└── README.md
```

## Usage Guide

### Creating a Run

A **run** represents a session of agent activity. To create a run:

1. Open the application at http://localhost:5173 (dev) or http://localhost:3000 (prod)
2. Click the **"Create Run"** button in the left panel
3. Enter a name and optional description
4. Click **"Create"**

**Via API**:
```bash
curl -X POST http://localhost:3000/api/runs \
  -H "Content-Type: application/json" \
  -d '{"name": "My First Run", "description": "Testing the system"}'
```

### Creating Tasks

**Tasks** are work items assigned to agents within a run:

1. Select a run from the left panel
2. Click **"Add Task"** in the middle panel
3. Enter task details and select an agent
4. Click **"Create"**

**Via API**:
```bash
curl -X POST http://localhost:3000/api/runs/{runId}/tasks \
  -H "Content-Type: application/json" \
  -d '{"name": "Process data", "agent_id": "agent-1", "description": "Clean and validate input"}'
```

### Viewing Outputs

The right panel displays agent outputs in real-time:

1. **Filter by Agent**: Click agent tabs to see their specific output
2. **Filter by Task**: Select a task to see only its events
3. **Event Types**: Color-coded badges indicate event types
   - 🟢 `AGENT_OUTPUT` - Normal output
   - 🔴 `AGENT_ERROR` - Error messages
   - 🔵 `SYSTEM_LOG` - System events
   - 🟡 `TASK_UPDATED` - Task status changes

### Real-time Updates

All changes are streamed to the UI via Server-Sent Events (SSE):
- New runs and tasks appear instantly
- Agent outputs stream in real-time
- Automatic reconnection on network issues

## API Endpoints

### Runs

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/runs` | List all runs |
| `GET` | `/api/runs/:id` | Get run details |
| `POST` | `/api/runs` | Create a new run |
| `PATCH` | `/api/runs/:id` | Update run status |

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/runs/:runId/tasks` | List tasks for a run |
| `POST` | `/api/runs/:runId/tasks` | Create task in run |
| `PATCH` | `/api/tasks/:id` | Update task |

### Events

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/events` | Query events with filters |
| `POST` | `/api/events` | Create event (testing) |
| `GET` | `/events/stream` | SSE stream (real-time) |

**Query parameters for `/api/events`**:
- `run_id` - Filter by run ID
- `task_id` - Filter by task ID
- `agent_id` - Filter by agent ID
- `type` - Filter by event type
- `limit` - Max events to return (default: 100)
- `offset` - Pagination offset

## Development

### Working on Backend Only

```bash
cd server
pnpm dev
```

Backend runs on http://localhost:3000

### Working on Frontend Only

```bash
cd web
pnpm dev
```

Frontend runs on http://localhost:5173

**Note**: Frontend requires backend to be running for full functionality.

### Adding Dependencies

```bash
# Add to backend
cd server
pnpm add <package-name>

# Add to frontend
cd web
pnpm add <package-name>

# Add dev dependency
pnpm add -D <package-name>
```

### Code Quality

```bash
# Run linter
pnpm lint

# Auto-fix linting issues
pnpm lint --fix

# Format all code
pnpm format
```

## Production Deployment

### Build

```bash
./scripts/build.sh
```

This creates:
- `server/dist/` - Compiled backend code
- `web/dist/` - Static frontend assets

### Start Production Server

```bash
./scripts/start.sh
```

The production server serves both the API and static frontend at http://localhost:3000

## Troubleshooting

### Port Already in Use

**Backend (port 3000)**:
```bash
# Find process using port 3000
lsof -ti:3000

# Kill the process
kill -9 $(lsof -ti:3000)
```

**Frontend (port 5173)**:
```bash
# Find process using port 5173
lsof -ti:5173

# Kill the process
kill -9 $(lsof -ti:5173)
```

### Dependencies Not Installing

```bash
# Clear pnpm cache
pnpm store prune

# Remove all node_modules
pnpm clean

# Reinstall
./scripts/install.sh
```

### Backend Won't Start

1. **Check Node.js version**:
   ```bash
   node --version  # Should be v18 or higher
   ```

2. **Check for database file permissions**:
   ```bash
   ls -la server/data/
   ```

3. **Check logs**:
   ```bash
   cd server
   pnpm dev  # Look for error messages
   ```

4. **Verify SQLite installation**:
   ```bash
   cd server
   pnpm list better-sqlite3
   ```

### Frontend Won't Connect to Backend

1. **Verify backend is running**:
   ```bash
   curl http://localhost:3000/api/runs
   ```

2. **Check browser console** for CORS or network errors

3. **Verify API URL** in `web/src/services/api.ts`

4. **Clear browser cache** and reload

### SSE Connection Issues

1. **Check SSE endpoint**:
   ```bash
   curl -N http://localhost:3000/events/stream
   ```

2. **Look for network errors** in browser DevTools (Network tab)

3. **Check firewall settings** - ensure localhost connections are allowed

4. **Restart backend server** - SSE connections may need refresh

### Build Failures

**TypeScript errors**:
```bash
# Check TypeScript compilation
cd server && pnpm exec tsc --noEmit
cd web && pnpm exec tsc --noEmit
```

**Missing dependencies**:
```bash
./scripts/install.sh
```

**Clean build**:
```bash
# Remove old builds
rm -rf server/dist web/dist

# Rebuild
./scripts/build.sh
```

### Database Issues

**Reset database**:
```bash
cd server
rm -f data/teamagents.db  # ⚠️ This deletes all data
pnpm dev  # Will recreate fresh database
```

**Check database schema**:
```bash
cd server
sqlite3 data/teamagents.db ".schema"
```

### General Issues

1. **Restart everything**:
   ```bash
   # Stop all processes (Ctrl+C)
   # Then:
   ./scripts/dev.sh
   ```

2. **Check for updates**:
   ```bash
   pnpm outdated
   ```

3. **Verify workspace configuration**:
   ```bash
   pnpm list --depth 0
   ```

## Configuration

### Environment Variables

Create a `.env` file in the `server/` directory (optional):

```env
# Server configuration
PORT=3000
HOST=127.0.0.1

# Database
DB_PATH=./data/teamagents.db

# Logging
LOG_LEVEL=info
```

### Changing Ports

**Backend**:
Edit `server/src/server.ts`:
```typescript
const PORT = process.env.PORT || 3000;
```

**Frontend**:
Edit `web/vite.config.ts`:
```typescript
export default defineConfig({
  server: {
    port: 5173,
  },
});
```

## Testing

### Backend Tests

```bash
cd server
pnpm test
```

### Frontend Tests

```bash
cd web
pnpm test
```

### Integration Tests

```bash
pnpm test
```

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + TailwindCSS
- **Backend**: Node.js + Express + TypeScript
- **Database**: SQLite 3 (better-sqlite3)
- **Real-time**: Server-Sent Events (SSE)
- **Package Manager**: pnpm workspaces
- **Build Tools**: TypeScript, Vite
- **Code Quality**: ESLint, Prettier

## Contributing

1. Follow the coding standards in `CLAUDE.md`
2. Use TypeScript strict mode (no `any` types)
3. Run linter before committing: `pnpm lint`
4. Format code: `pnpm format`
5. Test your changes thoroughly

## Architecture

See `STATUS.md` for detailed architecture decisions and `CLAUDE.md` for development guidelines.

### Key Design Choices

- **SSE over WebSocket**: Simpler for one-way server → client communication
- **SQLite over JSON**: Better querying, ACID guarantees, no custom locking
- **pnpm workspaces**: Efficient monorepo management with shared dependencies
- **Local-first**: No cloud dependencies, runs completely offline

## License

MIT

## Support

For issues or questions:
- Check the [Troubleshooting](#troubleshooting) section
- Review `REQUIREMENTS.md` for full specification
- Consult `CLAUDE.md` for development guidelines
- Check `STATUS.md` for project status and architecture

---

**Last Updated**: 2026-02-10
**Version**: 1.0.0
