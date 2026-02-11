# Testing Guide

This document outlines the testing strategy and setup for TeamAgents GUI.

## Testing Stack

- **Backend**: Node.js built-in test runner + tsx
- **Frontend**: Vitest + React Testing Library
- **Integration**: Manual testing and API contract validation

## Backend Testing

### Setup

Backend tests use Node.js built-in test runner with TypeScript support via tsx.

**Dependencies** (already in server/package.json):
```json
{
  "devDependencies": {
    "tsx": "^4.7.0",
    "@types/node": "^20.10.6"
  }
}
```

### Running Tests

```bash
cd server
pnpm test
```

### Test Structure

```
server/
├── src/
│   ├── routes/
│   │   ├── runs.ts
│   │   └── runs.test.ts
│   ├── db/
│   │   ├── database.ts
│   │   └── database.test.ts
│   └── events/
│       ├── event-store.ts
│       └── event-store.test.ts
```

### Example Backend Test

```typescript
// server/src/routes/runs.test.ts
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import { initDatabase } from '../db/database.js';

describe('Runs API', () => {
  before(() => {
    // Setup test database
    initDatabase(':memory:');
  });

  it('should create a new run', async () => {
    const response = await fetch('http://localhost:3000/api/runs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Run',
        description: 'Testing',
      }),
    });

    assert.strictEqual(response.status, 201);
    const data = await response.json();
    assert.ok(data.run_id);
    assert.strictEqual(data.name, 'Test Run');
  });

  it('should list all runs', async () => {
    const response = await fetch('http://localhost:3000/api/runs');
    assert.strictEqual(response.status, 200);

    const data = await response.json();
    assert.ok(Array.isArray(data));
  });

  after(() => {
    // Cleanup
  });
});
```

### Running Backend Tests

```bash
# Run all tests
cd server
pnpm test

# Run specific test file
pnpm exec tsx --test src/routes/runs.test.ts

# Run with watch mode
pnpm exec tsx --test --watch src/**/*.test.ts
```

## Frontend Testing

### Setup

Frontend tests use Vitest and React Testing Library.

**Dependencies** (to be added to web/package.json):
```bash
cd web
pnpm add -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

### Running Tests

```bash
cd web
pnpm test
```

### Test Structure

```
web/
├── src/
│   ├── components/
│   │   ├── RunsList.tsx
│   │   └── RunsList.test.tsx
│   ├── hooks/
│   │   ├── useSSE.ts
│   │   └── useSSE.test.ts
│   └── services/
│       ├── api.ts
│       └── api.test.ts
```

### Example Frontend Test

```typescript
// web/src/components/RunsList.test.tsx
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RunsList } from './RunsList';

describe('RunsList', () => {
  it('renders empty state when no runs', () => {
    render(<RunsList runs={[]} onSelectRun={vi.fn()} />);
    expect(screen.getByText(/no runs/i)).toBeInTheDocument();
  });

  it('renders list of runs', () => {
    const runs = [
      { run_id: '1', name: 'Run 1', status: 'active', created_at: new Date().toISOString() },
      { run_id: '2', name: 'Run 2', status: 'completed', created_at: new Date().toISOString() },
    ];

    render(<RunsList runs={runs} onSelectRun={vi.fn()} />);
    expect(screen.getByText('Run 1')).toBeInTheDocument();
    expect(screen.getByText('Run 2')).toBeInTheDocument();
  });
});
```

### Vitest Configuration

Create `web/vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
  },
});
```

Create `web/src/test/setup.ts`:
```typescript
import '@testing-library/jest-dom';
```

## Integration Testing

### Manual Test Checklist

**Run Management**:
- [ ] Create a new run
- [ ] View run details
- [ ] Update run status
- [ ] List all runs

**Task Management**:
- [ ] Create task in run
- [ ] Update task status
- [ ] View tasks for run
- [ ] Filter tasks by status

**Event Streaming**:
- [ ] Connect to SSE stream
- [ ] Receive real-time events
- [ ] Reconnect after disconnect
- [ ] Filter events by run/task/agent

**UI Functionality**:
- [ ] Three-panel layout renders correctly
- [ ] Run selection updates task list
- [ ] Task selection filters output
- [ ] Agent tabs work correctly
- [ ] Create forms validate input
- [ ] Error states display properly

### API Contract Testing

Test all endpoints match the contract:

```bash
# Create run
curl -X POST http://localhost:3000/api/runs \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","description":"Testing"}'

# List runs
curl http://localhost:3000/api/runs

# Get run
curl http://localhost:3000/api/runs/{id}

# Create task
curl -X POST http://localhost:3000/api/runs/{runId}/tasks \
  -H "Content-Type: application/json" \
  -d '{"name":"Task 1","agent_id":"agent-1"}'

# List tasks
curl http://localhost:3000/api/runs/{runId}/tasks

# Update task
curl -X PATCH http://localhost:3000/api/tasks/{id} \
  -H "Content-Type: application/json" \
  -d '{"status":"completed"}'

# Query events
curl "http://localhost:3000/api/events?run_id={id}&limit=50"

# SSE stream
curl -N http://localhost:3000/events/stream
```

## E2E Testing (Optional)

For comprehensive end-to-end testing, consider using Playwright:

```bash
pnpm add -D @playwright/test

# Run E2E tests
pnpm exec playwright test
```

## Test Coverage

```bash
# Backend coverage (Node.js built-in)
cd server
pnpm test --experimental-test-coverage

# Frontend coverage (Vitest)
cd web
pnpm test --coverage
```

## CI/CD Integration

Add to your CI pipeline (e.g., GitHub Actions):

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install

      - name: Lint
        run: pnpm lint

      - name: Test backend
        run: cd server && pnpm test

      - name: Test frontend
        run: cd web && pnpm test

      - name: Build
        run: pnpm build
```

## Testing Best Practices

1. **Write tests alongside code** - Create `.test.ts` files next to implementation
2. **Test behavior, not implementation** - Focus on user-facing functionality
3. **Use descriptive test names** - Clearly state what is being tested
4. **Keep tests isolated** - Each test should be independent
5. **Mock external dependencies** - Use in-memory database for backend tests
6. **Test error cases** - Ensure error handling works correctly
7. **Maintain test performance** - Keep tests fast for quick feedback

## Debugging Tests

**Backend**:
```bash
cd server
node --inspect-brk node_modules/.bin/tsx --test src/**/*.test.ts
```

**Frontend**:
```bash
cd web
pnpm test --inspect-brk
```

## Resources

- [Node.js Test Runner](https://nodejs.org/api/test.html)
- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Playwright](https://playwright.dev/)

---

**Note**: This is a testing guide for the MVP. Expand test coverage as the application grows.
