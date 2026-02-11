# Contributing Guide

Thank you for contributing to TeamAgents GUI! This guide will help you get started.

## Development Setup

### Prerequisites

- Node.js v18 or higher
- pnpm v8 or higher

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd teamAgents-gui

# Install all dependencies
./scripts/install.sh

# Start development servers
./scripts/dev.sh
```

## Coding Standards

### TypeScript

- **Strict mode required**: All code must use TypeScript strict mode
- **No `any` types**: Use proper types or `unknown` with type guards
- **Explicit return types**: For public functions (optional for internal)

### Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Files | kebab-case | `event-store.ts` |
| Components | PascalCase | `TaskList.tsx` |
| Functions/Variables | camelCase | `createRun`, `eventId` |
| Constants | UPPER_SNAKE_CASE | `MAX_EVENTS`, `DEFAULT_PORT` |
| Types/Interfaces | PascalCase | `Event`, `ApiResponse` |

### Import Order

```typescript
// 1. External dependencies
import React from 'react';
import express from 'express';

// 2. Shared types
import { Event } from '@shared/types';

// 3. Local modules
import { EventService } from './services';

// 4. Relative imports
import { Button } from '../components';
```

### File Structure

```typescript
// 1. Imports
import { ... } from '...';

// 2. Types and interfaces
interface LocalType { ... }

// 3. Constants
const MAX_RETRIES = 3;

// 4. Main implementation
export function myFunction() { ... }

// 5. Helper functions (not exported)
function helperFunction() { ... }
```

## Code Quality

### Linting

```bash
# Run linter
pnpm lint

# Auto-fix issues
pnpm lint --fix
```

### Formatting

```bash
# Format all code
pnpm format

# Check formatting
pnpm exec prettier --check .
```

### Type Checking

```bash
# Backend
cd server && pnpm exec tsc --noEmit

# Frontend
cd web && pnpm exec tsc --noEmit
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

### Writing Tests

- Place tests next to implementation: `file.ts` → `file.test.ts`
- Use descriptive test names
- Test behavior, not implementation
- Mock external dependencies

See `TESTING.md` for detailed testing guide.

## Git Workflow

### Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring
- `test/description` - Test additions/updates

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): description

[optional body]

[optional footer]
```

**Types**:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation only
- `style:` Formatting (no code change)
- `refactor:` Code restructuring
- `test:` Adding/updating tests
- `chore:` Tooling/config changes

**Examples**:
```bash
feat(api): add event filtering endpoint
fix(sse): handle reconnection on network error
docs(readme): add troubleshooting section
refactor(db): optimize query performance
test(runs): add integration tests
chore(deps): update dependencies
```

### Pull Request Process

1. **Create a branch** from `main`
   ```bash
   git checkout -b feature/my-feature
   ```

2. **Make your changes**
   - Follow coding standards
   - Add tests
   - Update documentation

3. **Test your changes**
   ```bash
   pnpm lint
   pnpm test
   pnpm build
   ```

4. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add my feature"
   ```

5. **Push and create PR**
   ```bash
   git push origin feature/my-feature
   ```

6. **PR Requirements**:
   - [ ] All tests pass
   - [ ] No linting errors
   - [ ] Code is formatted
   - [ ] Documentation updated
   - [ ] No breaking changes (or documented)

## Project Structure

### Backend (`server/`)

```
server/
├── src/
│   ├── db/         # Database layer
│   ├── routes/     # API endpoints
│   ├── events/     # SSE handlers
│   ├── models/     # Data models
│   └── server.ts   # Entry point
```

### Frontend (`web/`)

```
web/
├── src/
│   ├── components/ # React components
│   ├── hooks/      # Custom hooks
│   ├── services/   # API clients
│   ├── types/      # Frontend types
│   └── App.tsx     # Root component
```

### Shared (`shared/`)

```
shared/
└── types/
    ├── events.ts   # Event schema
    ├── api.ts      # API contracts
    └── entities.ts # Run/Task/Agent types
```

## API Guidelines

### Backend

- **Validate all inputs** using Zod or similar
- **Return proper HTTP status codes**
- **Use TypeScript types** from `shared/types/`
- **Handle errors gracefully**
- **Add JSDoc comments** for public APIs

### Frontend

- **Use shared types** from `shared/types/`
- **Handle loading states** with spinners
- **Handle error states** with toasts
- **Implement retry logic** for network errors

## Shared Types

- **Location**: All shared types go in `shared/types/`
- **No logic**: Only types and interfaces
- **Named exports**: Use `export interface` or `export type`
- **Document breaking changes** with comments

## Performance Guidelines

### Backend

- Index database columns used in queries
- Use prepared statements
- Batch database operations
- Implement pagination for large datasets

### Frontend

- Virtualize long lists (>1000 items)
- Debounce search inputs
- Lazy load components
- Use React.memo for expensive components

## Security Guidelines

1. **Validate all inputs** server-side
2. **Sanitize user content** before display
3. **Use parameterized queries** (SQL injection prevention)
4. **Bind to localhost** by default
5. **No secrets in code** - use environment variables

## Documentation

### Code Comments

- **Use JSDoc** for public APIs
- **Explain "why"**, not "what"
- **Document complex logic**
- **Keep comments up-to-date**

### README Updates

Update `README.md` when:
- Adding new features
- Changing API endpoints
- Updating configuration
- Adding new scripts

## Common Tasks

### Adding a New API Endpoint

1. Define types in `shared/types/api.ts`
2. Implement route in `server/src/routes/`
3. Add route to `server/src/server.ts`
4. Update API client in `web/src/services/api.ts`
5. Update `README.md` API section

### Adding a New Event Type

1. Add to `EventType` enum in `shared/types/events.ts`
2. Update event payload types
3. Update backend event creation
4. Update frontend event handling
5. Document in `CLAUDE.md`

### Adding a New Component

1. Create component in `web/src/components/`
2. Create test file: `ComponentName.test.tsx`
3. Export from `index.ts` if needed
4. Update Storybook (if used)

## Troubleshooting

### Build Errors

```bash
# Clean and rebuild
pnpm clean
./scripts/install.sh
./scripts/build.sh
```

### Type Errors

```bash
# Check types
cd server && pnpm exec tsc --noEmit
cd web && pnpm exec tsc --noEmit
```

### Dependency Issues

```bash
# Clear pnpm cache
pnpm store prune

# Reinstall
pnpm clean
./scripts/install.sh
```

## Getting Help

- Check `README.md` for setup and usage
- Review `CLAUDE.md` for architecture
- See `TESTING.md` for testing guide
- Look at existing code for examples

## Code Review Checklist

### Reviewer

- [ ] Code follows style guidelines
- [ ] No TypeScript `any` types
- [ ] Tests are included
- [ ] Documentation is updated
- [ ] No console.log statements
- [ ] Error handling is proper
- [ ] Performance is acceptable
- [ ] Security considerations addressed

### Author

Before requesting review:
- [ ] Self-review completed
- [ ] Tests pass: `pnpm test`
- [ ] Linting passes: `pnpm lint`
- [ ] Build succeeds: `pnpm build`
- [ ] Documentation updated
- [ ] Commit messages follow convention
- [ ] PR description is clear

## Definition of Done

A task is complete when:

1. ✅ Code follows all standards
2. ✅ Types are properly defined
3. ✅ Error handling implemented
4. ✅ Tests pass
5. ✅ Documentation updated
6. ✅ Code reviewed
7. ✅ Integration verified
8. ✅ No console errors/warnings

## Resources

- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [React Documentation](https://react.dev/)
- [Express.js Guide](https://expressjs.com/)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [ESLint Rules](https://eslint.org/docs/rules/)
- [Prettier Options](https://prettier.io/docs/en/options.html)

---

Thank you for contributing to TeamAgents GUI!
