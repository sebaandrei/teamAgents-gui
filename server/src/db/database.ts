/**
 * Database Connection and Setup
 *
 * SQLite database initialization and helper functions
 */

import Database from 'better-sqlite3';
import { readFileSync } from 'fs';
import { join } from 'path';
import { Run, Task, RunStatus, TaskStatus } from '../../../shared/types/entities';
import { Event, EventType } from '../../../shared/types/events';

const DB_PATH = process.env.DB_PATH || join(__dirname, '../../data/teamagents.db');

let db: Database.Database | null = null;

/**
 * Initialize database connection and schema
 */
export function initDatabase(): Database.Database {
  if (db) {
    return db;
  }

  try {
    db = new Database(DB_PATH, { verbose: console.log });

    // Enable foreign keys
    db.pragma('foreign_keys = ON');

    // Read and execute main schema
    const schemaPath = join(__dirname, 'schema.sql');
    const schema = readFileSync(schemaPath, 'utf-8');
    db.exec(schema);

    // Read and execute Claude schema
    const claudeSchemaPath = join(__dirname, 'schema-claude.sql');
    const claudeSchema = readFileSync(claudeSchemaPath, 'utf-8');
    db.exec(claudeSchema);

    console.log(`[Database] Initialized at ${DB_PATH}`);

    return db;
  } catch (error) {
    console.error('[Database] Initialization failed:', error);
    throw new Error('Failed to initialize database');
  }
}

/**
 * Get database instance
 */
export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

/**
 * Close database connection
 */
export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
    console.log('[Database] Connection closed');
  }
}

/**
 * Run operations
 */

export interface RunRow {
  id: string;
  name: string;
  description: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  metadata: string | null;
}

export function createRun(run: Run): Run {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO runs (id, name, description, status, created_at, updated_at, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    run.id,
    run.name,
    run.description || null,
    run.status,
    run.created_at,
    run.updated_at,
    run.metadata ? JSON.stringify(run.metadata) : null
  );

  return run;
}

export function getRunById(id: string): Run | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM runs WHERE id = ?');
  const row = stmt.get(id) as RunRow | undefined;

  if (!row) {
    return null;
  }

  return rowToRun(row);
}

export function listRuns(options: { status?: string; limit?: number; offset?: number } = {}): Run[] {
  const db = getDatabase();
  let query = 'SELECT * FROM runs';
  const params: unknown[] = [];

  if (options.status) {
    query += ' WHERE status = ?';
    params.push(options.status);
  }

  query += ' ORDER BY created_at DESC';

  if (options.limit) {
    query += ' LIMIT ?';
    params.push(options.limit);
  }

  if (options.offset) {
    query += ' OFFSET ?';
    params.push(options.offset);
  }

  const stmt = db.prepare(query);
  const rows = stmt.all(...params) as RunRow[];

  return rows.map(rowToRun);
}

export function updateRun(id: string, updates: { status?: string; metadata?: Record<string, unknown> }): Run | null {
  const db = getDatabase();
  const existing = getRunById(id);

  if (!existing) {
    return null;
  }

  const updatedAt = new Date().toISOString();
  const newMetadata = updates.metadata ? JSON.stringify(updates.metadata) : undefined;

  const stmt = db.prepare(`
    UPDATE runs
    SET status = COALESCE(?, status),
        metadata = COALESCE(?, metadata),
        updated_at = ?
    WHERE id = ?
  `);

  stmt.run(
    updates.status || null,
    newMetadata || null,
    updatedAt,
    id
  );

  return getRunById(id);
}

function rowToRun(row: RunRow): Run {
  return {
    id: row.id,
    name: row.name,
    description: row.description || undefined,
    status: row.status as RunStatus,
    created_at: row.created_at,
    updated_at: row.updated_at,
    metadata: row.metadata ? JSON.parse(row.metadata) : undefined
  };
}

/**
 * Task operations
 */

export interface TaskRow {
  id: string;
  run_id: string;
  name: string;
  description: string | null;
  agent_id: string;
  status: string;
  created_at: string;
  updated_at: string;
  metadata: string | null;
}

export function createTask(task: Task): Task {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO tasks (id, run_id, name, description, agent_id, status, created_at, updated_at, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    task.id,
    task.run_id,
    task.name,
    task.description || null,
    task.agent_id,
    task.status,
    task.created_at,
    task.updated_at,
    task.metadata ? JSON.stringify(task.metadata) : null
  );

  return task;
}

export function getTaskById(id: string): Task | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM tasks WHERE id = ?');
  const row = stmt.get(id) as TaskRow | undefined;

  if (!row) {
    return null;
  }

  return rowToTask(row);
}

export function listTasks(options: {
  runId?: string;
  status?: string;
  agentId?: string;
  limit?: number;
  offset?: number;
}): Task[] {
  const db = getDatabase();
  let query = 'SELECT * FROM tasks WHERE 1=1';
  const params: unknown[] = [];

  if (options.runId) {
    query += ' AND run_id = ?';
    params.push(options.runId);
  }

  if (options.status) {
    query += ' AND status = ?';
    params.push(options.status);
  }

  if (options.agentId) {
    query += ' AND agent_id = ?';
    params.push(options.agentId);
  }

  query += ' ORDER BY created_at DESC';

  if (options.limit) {
    query += ' LIMIT ?';
    params.push(options.limit);
  }

  if (options.offset) {
    query += ' OFFSET ?';
    params.push(options.offset);
  }

  const stmt = db.prepare(query);
  const rows = stmt.all(...params) as TaskRow[];

  return rows.map(rowToTask);
}

export function updateTask(id: string, updates: { status?: string; metadata?: Record<string, unknown> }): Task | null {
  const db = getDatabase();
  const existing = getTaskById(id);

  if (!existing) {
    return null;
  }

  const updatedAt = new Date().toISOString();
  const newMetadata = updates.metadata ? JSON.stringify(updates.metadata) : undefined;

  const stmt = db.prepare(`
    UPDATE tasks
    SET status = COALESCE(?, status),
        metadata = COALESCE(?, metadata),
        updated_at = ?
    WHERE id = ?
  `);

  stmt.run(
    updates.status || null,
    newMetadata || null,
    updatedAt,
    id
  );

  return getTaskById(id);
}

function rowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    run_id: row.run_id,
    name: row.name,
    description: row.description || undefined,
    agent_id: row.agent_id,
    status: row.status as TaskStatus,
    created_at: row.created_at,
    updated_at: row.updated_at,
    metadata: row.metadata ? JSON.parse(row.metadata) : undefined
  };
}

/**
 * Event operations
 */

export interface EventRow {
  event_id: string;
  ts: string;
  run_id: string;
  task_id: string | null;
  agent_id: string | null;
  type: string;
  payload: string;
}

export function createEvent(event: Event): Event {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO events (event_id, ts, run_id, task_id, agent_id, type, payload)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    event.event_id,
    event.ts,
    event.run_id,
    event.task_id || null,
    event.agent_id || null,
    event.type,
    JSON.stringify(event.payload)
  );

  return event;
}

export function queryEvents(options: {
  runId?: string;
  taskId?: string;
  agentId?: string;
  type?: EventType;
  from?: string;
  to?: string;
  limit?: number;
  offset?: number;
}): Event[] {
  const db = getDatabase();
  let query = 'SELECT * FROM events WHERE 1=1';
  const params: unknown[] = [];

  if (options.runId) {
    query += ' AND run_id = ?';
    params.push(options.runId);
  }

  if (options.taskId) {
    query += ' AND task_id = ?';
    params.push(options.taskId);
  }

  if (options.agentId) {
    query += ' AND agent_id = ?';
    params.push(options.agentId);
  }

  if (options.type) {
    query += ' AND type = ?';
    params.push(options.type);
  }

  if (options.from) {
    query += ' AND ts >= ?';
    params.push(options.from);
  }

  if (options.to) {
    query += ' AND ts <= ?';
    params.push(options.to);
  }

  query += ' ORDER BY ts DESC';

  if (options.limit) {
    query += ' LIMIT ?';
    params.push(options.limit);
  }

  if (options.offset) {
    query += ' OFFSET ?';
    params.push(options.offset);
  }

  const stmt = db.prepare(query);
  const rows = stmt.all(...params) as EventRow[];

  return rows.map(rowToEvent);
}

function rowToEvent(row: EventRow): Event {
  return {
    event_id: row.event_id,
    ts: row.ts,
    run_id: row.run_id,
    task_id: row.task_id,
    agent_id: row.agent_id,
    type: row.type as EventType,
    payload: JSON.parse(row.payload)
  };
}
