/**
 * TeamAgents GUI Backend Server
 *
 * Main entry point for the Express server
 */

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { initDatabase, closeDatabase } from './db/database';
import { HealthCheckResponse } from '../../shared/types/api';
import runsRouter from './routes/runs';
import tasksRouter from './routes/tasks';
import eventsRouter from './routes/events';
import claudeTeamsRouter from './routes/claude-teams';
import claudeTasksRouter from './routes/claude-tasks';
import claudeMessagesRouter from './routes/claude-messages';
import sseManager from './events/sse-handler';
import { createFileWatcher, FileWatcher } from './watchers';
import { handleFileChange, initClaudeWatcherService } from './watchers/claude-watcher-service';
import { mkdir } from 'fs/promises';
import { dirname } from 'path';

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '127.0.0.1';

const startTime = Date.now();

// File watcher instance (initialized in startServer)
let fileWatcher: FileWatcher | null = null;

/**
 * Middleware setup
 */
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/**
 * Request logging middleware
 */
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });
  next();
});

/**
 * Health check endpoint
 */
app.get('/api/health', (req: Request, res: Response): void => {
  const response: HealthCheckResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    uptime: Math.floor((Date.now() - startTime) / 1000)
  };
  res.json(response);
});

/**
 * API Routes
 */
app.use('/api/runs', runsRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/events', eventsRouter);

/**
 * Claude Code API Routes
 */
app.use('/api/claude/teams', claudeTeamsRouter);
app.use('/api/claude/tasks', claudeTasksRouter);
app.use('/api/claude/messages', claudeMessagesRouter);

/**
 * SSE Stream endpoint - mount events router at /events for SSE
 */
app.use('/events', eventsRouter);

/**
 * 404 handler
 */
app.use((req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`
    }
  });
});

/**
 * Global error handler
 */
app.use((err: Error, req: Request, res: Response, next: NextFunction): void => {
  console.error('[Server] Unhandled error:', err);

  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred',
      details: process.env.NODE_ENV === 'development' ? { error: err.message, stack: err.stack } : undefined
    }
  });
});

/**
 * Initialize server
 */
async function startServer(): Promise<void> {
  try {
    // Ensure data directory exists
    const dbPath = process.env.DB_PATH || './data/teamagents.db';
    const dataDir = dirname(dbPath);

    try {
      await mkdir(dataDir, { recursive: true });
      console.log(`[Server] Data directory ensured: ${dataDir}`);
    } catch (error) {
      // Ignore if directory already exists
    }

    // Initialize database
    initDatabase();
    console.log('[Server] Database initialized');

    // Initialize Claude watcher service
    initClaudeWatcherService();

    // Initialize and start file watcher
    fileWatcher = createFileWatcher();
    fileWatcher.on((event) => {
      // Process through Claude watcher service
      handleFileChange(event).catch(error => {
        console.error('[Server] Error in file change handler:', error);
      });
    });
    await fileWatcher.start();
    console.log('[Server] File watcher initialized with Claude service');

    // Start listening
    const server = app.listen(PORT, HOST, () => {
      console.log('='.repeat(60));
      console.log('🚀 TeamAgents GUI Backend Server');
      console.log('='.repeat(60));
      console.log(`Server running at: http://${HOST}:${PORT}`);
      console.log(`Health check: http://${HOST}:${PORT}/api/health`);
      console.log(`SSE Stream: http://${HOST}:${PORT}/events/stream`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('='.repeat(60));
    });

    // Graceful shutdown
    const shutdown = async (signal: string): Promise<void> => {
      console.log(`\n[Server] ${signal} received, shutting down gracefully...`);

      server.close(() => {
        console.log('[Server] HTTP server closed');
      });

      // Stop file watcher
      if (fileWatcher) {
        await fileWatcher.stop();
      }

      sseManager.closeAll();
      closeDatabase();

      process.exit(0);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

  } catch (error) {
    console.error('[Server] Failed to start:', error);
    process.exit(1);
  }
}

// Start server
startServer();
