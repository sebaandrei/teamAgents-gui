# TeamAgents GUI - Frontend

React frontend for the TeamAgents GUI application.

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **TailwindCSS** - Styling
- **Zustand** - State management
- **React Hot Toast** - Toast notifications

## Project Structure

```
web/
├── src/
│   ├── components/      # React components
│   │   ├── RunList.tsx         # Left panel - runs
│   │   ├── TaskList.tsx        # Middle panel - tasks
│   │   ├── OutputPanel.tsx     # Right panel - event logs
│   │   ├── StatusBadge.tsx     # Status indicators
│   │   ├── Button.tsx          # Reusable button
│   │   └── ConnectionStatus.tsx # SSE connection indicator
│   ├── hooks/           # Custom React hooks
│   │   └── useSSE.ts           # SSE subscription with auto-reconnect
│   ├── services/        # API clients
│   │   └── api.ts              # REST API client
│   ├── store/           # State management
│   │   └── index.ts            # Zustand store
│   ├── App.tsx          # Main app component
│   ├── main.tsx         # Entry point
│   └── index.css        # Global styles
├── index.html           # HTML template
├── package.json         # Dependencies
├── tsconfig.json        # TypeScript config
├── vite.config.ts       # Vite config
└── tailwind.config.js   # TailwindCSS config
```

## Features

### Three-Panel Layout

```
┌──────────────────────────────────────────────┐
│  Runs (Left)   │  Tasks    │   Output        │
│  - Run 1       │  - Task 1 │ [Agent Logs]    │
│  - Run 2       │  - Task 2 │                 │
│  [New Run]     │ [New Task]│ Filters: ▼      │
└──────────────────────────────────────────────┘
```

### Real-Time Updates

- SSE (Server-Sent Events) subscription to `/events/stream`
- Automatic reconnection with exponential backoff
- Events appear in real-time as they're generated

### Event Management

- Cap at 500 events in memory by default
- Filter by agent, task, or event type
- Clear visual indicators for different event types

### Error Handling

- Toast notifications for errors
- No blank screens on failure
- Graceful degradation when backend is unavailable

## Development

### Prerequisites

- Node.js 18+
- pnpm

### Install Dependencies

```bash
cd web
pnpm install
```

### Start Dev Server

```bash
pnpm dev
```

The dev server will start at `http://localhost:5173` with hot reload enabled.

### Build for Production

```bash
pnpm build
```

Output will be in the `dist/` directory.

### Lint

```bash
pnpm lint
```

## API Integration

The frontend connects to the backend API at `http://localhost:3000`:

- REST API: `/api/*` endpoints
- SSE Stream: `/events/stream`

Vite dev server proxies these requests to the backend.

## Environment Variables

None required. All configuration is in `vite.config.ts`.

## Type Safety

All types are imported from the shared types package:

```typescript
import type { Run, Task, Event } from '@shared/types';
```

This ensures type consistency between frontend and backend.

## State Management

Uses Zustand for global state:

- `runs` - List of all runs
- `tasks` - List of tasks for selected run
- `events` - Recent events (capped at 500)
- `filters` - Active filters for event display
- `isConnected` - SSE connection status

## SSE Hook

`useSSE` hook handles real-time event streaming:

- Automatic connection on mount
- Exponential backoff reconnection (1s → 2s → 4s → ... → 30s max)
- Callbacks for `onEvent`, `onConnect`, `onDisconnect`, `onError`
- Clean disconnect on unmount

## Components

### RunList

- Displays all runs
- Create new runs
- Select a run to view its tasks
- Shows run status badges

### TaskList

- Displays tasks for selected run
- Create new tasks
- Assign tasks to agents
- Shows task status badges

### OutputPanel

- Real-time event log display
- Filter by agent, task, or event type
- Color-coded by event type
- Auto-scroll to latest events

## Styling

Uses TailwindCSS with custom color palette defined in `tailwind.config.js`.

Primary color is blue (`primary-*` classes).

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

Requires native EventSource support for SSE.
