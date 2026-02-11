# TeamAgents GUI - Backend Server

Backend service for the TeamAgents GUI application. Provides REST API endpoints, SQLite persistence, and Server-Sent Events (SSE) streaming.

## Features

- **REST API**: Full CRUD operations for runs, tasks, and events
- **SQLite Database**: Persistent storage with proper indexing
- **SSE Streaming**: Real-time event streaming to connected clients
- **Input Validation**: Zod-based request validation
- **Error Handling**: Graceful error handling with structured responses
- **TypeScript**: Fully typed with strict mode enabled
- **Localhost Binding**: Binds to 127.0.0.1 for security

## API Endpoints

### Runs
- `POST /api/runs` - Create new run
- `GET /api/runs` - List all runs
- `GET /api/runs/:id` - Get run details
- `PATCH /api/runs/:id` - Update run

### Tasks
- `POST /api/runs/:runId/tasks` - Create task in run
- `GET /api/runs/:runId/tasks` - List tasks for run
- `GET /api/tasks/:id` - Get task details
- `PATCH /api/tasks/:id` - Update task

### Events
- `GET /api/events` - Query events (with filters)
- `POST /api/events` - Create event (for testing)
- `GET /events/stream` - SSE stream

### Health
- `GET /api/health` - Health check

## Installation

```bash
pnpm install
```

## Development

```bash
pnpm dev
```

Server will start at `http://127.0.0.1:3000`

## Production Build

```bash
pnpm build
pnpm start
```

## Environment Variables

- `PORT` - Server port (default: 3000)
- `HOST` - Bind host (default: 127.0.0.1)
- `DB_PATH` - Database file path (default: ./data/teamagents.db)
- `CORS_ORIGIN` - Allowed CORS origin (default: http://localhost:5173)
- `NODE_ENV` - Environment (development/production)

## Database Schema

The SQLite database contains three tables:

### runs
- `id` (TEXT PRIMARY KEY)
- `name` (TEXT)
- `description` (TEXT)
- `status` (TEXT)
- `created_at` (TEXT)
- `updated_at` (TEXT)
- `metadata` (TEXT - JSON)

### tasks
- `id` (TEXT PRIMARY KEY)
- `run_id` (TEXT)
- `name` (TEXT)
- `description` (TEXT)
- `agent_id` (TEXT)
- `status` (TEXT)
- `created_at` (TEXT)
- `updated_at` (TEXT)
- `metadata` (TEXT - JSON)

### events
- `event_id` (TEXT PRIMARY KEY)
- `ts` (TEXT)
- `run_id` (TEXT)
- `task_id` (TEXT)
- `agent_id` (TEXT)
- `type` (TEXT)
- `payload` (TEXT - JSON)

All tables have proper indexes on frequently queried columns.

## SSE Stream Format

SSE messages follow this format:

```
event: message
id: 1
data: {"event_id":"...","ts":"...","run_id":"...","type":"...","payload":{...}}

event: heartbeat
data: {"timestamp":"..."}

event: connected
data: {"clientId":"...","timestamp":"..."}
```

Clients can reconnect using the `Last-Event-ID` header.

## Error Response Format

All errors follow this structure:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {}
  }
}
```

## Testing

Create a test event:

```bash
curl -X POST http://127.0.0.1:3000/api/events \
  -H "Content-Type: application/json" \
  -d '{
    "run_id": "some-uuid",
    "type": "SYSTEM_LOG",
    "payload": {"message": "Test", "level": "info"}
  }'
```

Subscribe to SSE stream:

```bash
curl -N http://127.0.0.1:3000/events/stream
```

## Architecture

- `/src/server.ts` - Main Express application
- `/src/db/` - Database layer (SQLite)
- `/src/routes/` - API route handlers
- `/src/events/` - SSE streaming manager
- `/src/models/` - Data models (if needed)

## Security

- Binds to localhost (127.0.0.1) only
- CORS restricted to specified origin
- Input validation on all endpoints
- No authentication (local-only application)
- Request size limits enforced
