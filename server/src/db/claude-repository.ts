/**
 * Claude Code Repository
 *
 * CRUD operations for Claude Code teams, members, tasks, and messages
 */

import { getDatabase } from './database';

/**
 * Type definitions for Claude entities
 */

export interface ClaudeTeam {
  team_name: string;
  description?: string;
  created_at: string;
  metadata?: Record<string, unknown>;
}

export interface ClaudeMember {
  id?: number;
  team_name: string;
  agent_id: string;
  name: string;
  agent_type?: string;
  role?: string;
  status?: string;
  created_at: string;
  metadata?: Record<string, unknown>;
}

export interface ClaudeTask {
  id?: number;
  team_name: string;
  task_id: string;
  subject: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'deleted';
  owner?: string;
  active_form?: string;
  blocks?: string[];
  blocked_by?: string[];
  created_at: string;
  updated_at: string;
  metadata?: Record<string, unknown>;
}

export interface ClaudeMessage {
  id?: number;
  team_name: string;
  message_id: string;
  from_agent: string;
  to_agent?: string;
  message_type: string;
  summary?: string;
  content: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

/**
 * Database row types
 */

interface ClaudeTeamRow {
  team_name: string;
  description: string | null;
  created_at: string;
  metadata: string | null;
}

interface ClaudeMemberRow {
  id: number;
  team_name: string;
  agent_id: string;
  name: string;
  agent_type: string | null;
  role: string | null;
  status: string | null;
  created_at: string;
  metadata: string | null;
}

interface ClaudeTaskRow {
  id: number;
  team_name: string;
  task_id: string;
  subject: string;
  description: string | null;
  status: string;
  owner: string | null;
  active_form: string | null;
  blocks: string | null;
  blocked_by: string | null;
  created_at: string;
  updated_at: string;
  metadata: string | null;
}

interface ClaudeMessageRow {
  id: number;
  team_name: string;
  message_id: string;
  from_agent: string;
  to_agent: string | null;
  message_type: string;
  summary: string | null;
  content: string;
  timestamp: string;
  metadata: string | null;
}

/**
 * Row to entity converters
 */

function rowToTeam(row: ClaudeTeamRow): ClaudeTeam {
  return {
    team_name: row.team_name,
    description: row.description || undefined,
    created_at: row.created_at,
    metadata: row.metadata ? JSON.parse(row.metadata) : undefined
  };
}

function rowToMember(row: ClaudeMemberRow): ClaudeMember {
  return {
    id: row.id,
    team_name: row.team_name,
    agent_id: row.agent_id,
    name: row.name,
    agent_type: row.agent_type || undefined,
    role: row.role || undefined,
    status: row.status || undefined,
    created_at: row.created_at,
    metadata: row.metadata ? JSON.parse(row.metadata) : undefined
  };
}

function rowToTask(row: ClaudeTaskRow): ClaudeTask {
  return {
    id: row.id,
    team_name: row.team_name,
    task_id: row.task_id,
    subject: row.subject,
    description: row.description || undefined,
    status: row.status as ClaudeTask['status'],
    owner: row.owner || undefined,
    active_form: row.active_form || undefined,
    blocks: row.blocks ? JSON.parse(row.blocks) : undefined,
    blocked_by: row.blocked_by ? JSON.parse(row.blocked_by) : undefined,
    created_at: row.created_at,
    updated_at: row.updated_at,
    metadata: row.metadata ? JSON.parse(row.metadata) : undefined
  };
}

function rowToMessage(row: ClaudeMessageRow): ClaudeMessage {
  return {
    id: row.id,
    team_name: row.team_name,
    message_id: row.message_id,
    from_agent: row.from_agent,
    to_agent: row.to_agent || undefined,
    message_type: row.message_type,
    summary: row.summary || undefined,
    content: row.content,
    timestamp: row.timestamp,
    metadata: row.metadata ? JSON.parse(row.metadata) : undefined
  };
}

/**
 * Team operations
 */

export function createOrUpdateTeam(team: ClaudeTeam): ClaudeTeam {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO claude_teams (team_name, description, created_at, metadata)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(team_name) DO UPDATE SET
      description = excluded.description,
      metadata = excluded.metadata
  `);

  stmt.run(
    team.team_name,
    team.description || null,
    team.created_at,
    team.metadata ? JSON.stringify(team.metadata) : null
  );

  return team;
}

export function getTeamByName(teamName: string): ClaudeTeam | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM claude_teams WHERE team_name = ?');
  const row = stmt.get(teamName) as ClaudeTeamRow | undefined;

  return row ? rowToTeam(row) : null;
}

export function listTeams(): ClaudeTeam[] {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM claude_teams ORDER BY created_at DESC');
  const rows = stmt.all() as ClaudeTeamRow[];

  return rows.map(rowToTeam);
}

export function deleteTeam(teamName: string): boolean {
  const db = getDatabase();
  const stmt = db.prepare('DELETE FROM claude_teams WHERE team_name = ?');
  const result = stmt.run(teamName);

  return result.changes > 0;
}

/**
 * Member operations
 */

export function createOrUpdateMember(member: ClaudeMember): ClaudeMember {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO claude_members (team_name, agent_id, name, agent_type, role, status, created_at, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(team_name, agent_id) DO UPDATE SET
      name = excluded.name,
      agent_type = excluded.agent_type,
      role = excluded.role,
      status = excluded.status,
      metadata = excluded.metadata
  `);

  const result = stmt.run(
    member.team_name,
    member.agent_id,
    member.name,
    member.agent_type || null,
    member.role || null,
    member.status || null,
    member.created_at,
    member.metadata ? JSON.stringify(member.metadata) : null
  );

  // If this was an insert, get the new ID
  if (!member.id) {
    member.id = result.lastInsertRowid as number;
  }

  return member;
}

export function listMembersByTeam(teamName: string): ClaudeMember[] {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM claude_members WHERE team_name = ? ORDER BY created_at');
  const rows = stmt.all(teamName) as ClaudeMemberRow[];

  return rows.map(rowToMember);
}

export function getMemberByAgentId(teamName: string, agentId: string): ClaudeMember | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM claude_members WHERE team_name = ? AND agent_id = ?');
  const row = stmt.get(teamName, agentId) as ClaudeMemberRow | undefined;

  return row ? rowToMember(row) : null;
}

/**
 * Task operations
 */

export function createOrUpdateTask(task: ClaudeTask): ClaudeTask {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO claude_tasks (team_name, task_id, subject, description, status, owner, active_form, blocks, blocked_by, created_at, updated_at, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(team_name, task_id) DO UPDATE SET
      subject = excluded.subject,
      description = excluded.description,
      status = excluded.status,
      owner = excluded.owner,
      active_form = excluded.active_form,
      blocks = excluded.blocks,
      blocked_by = excluded.blocked_by,
      updated_at = excluded.updated_at,
      metadata = excluded.metadata
  `);

  const result = stmt.run(
    task.team_name,
    task.task_id,
    task.subject,
    task.description || null,
    task.status,
    task.owner || null,
    task.active_form || null,
    task.blocks ? JSON.stringify(task.blocks) : null,
    task.blocked_by ? JSON.stringify(task.blocked_by) : null,
    task.created_at,
    task.updated_at,
    task.metadata ? JSON.stringify(task.metadata) : null
  );

  if (!task.id) {
    task.id = result.lastInsertRowid as number;
  }

  return task;
}

export function listTasksByTeam(teamName: string, options?: { status?: string; owner?: string }): ClaudeTask[] {
  const db = getDatabase();
  let query = 'SELECT * FROM claude_tasks WHERE team_name = ?';
  const params: unknown[] = [teamName];

  if (options?.status) {
    query += ' AND status = ?';
    params.push(options.status);
  }

  if (options?.owner) {
    query += ' AND owner = ?';
    params.push(options.owner);
  }

  query += ' ORDER BY created_at';

  const stmt = db.prepare(query);
  const rows = stmt.all(...params) as ClaudeTaskRow[];

  return rows.map(rowToTask);
}

export function getTaskById(teamName: string, taskId: string): ClaudeTask | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM claude_tasks WHERE team_name = ? AND task_id = ?');
  const row = stmt.get(teamName, taskId) as ClaudeTaskRow | undefined;

  return row ? rowToTask(row) : null;
}

/**
 * Message operations
 */

export function createMessage(message: ClaudeMessage): ClaudeMessage {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO claude_messages (team_name, message_id, from_agent, to_agent, message_type, summary, content, timestamp, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(team_name, message_id) DO NOTHING
  `);

  const result = stmt.run(
    message.team_name,
    message.message_id,
    message.from_agent,
    message.to_agent || null,
    message.message_type,
    message.summary || null,
    message.content,
    message.timestamp,
    message.metadata ? JSON.stringify(message.metadata) : null
  );

  if (!message.id && result.changes > 0) {
    message.id = result.lastInsertRowid as number;
  }

  return message;
}

export function listMessagesByTeam(teamName: string, options?: {
  fromAgent?: string;
  toAgent?: string;
  limit?: number;
  offset?: number;
}): ClaudeMessage[] {
  const db = getDatabase();
  let query = 'SELECT * FROM claude_messages WHERE team_name = ?';
  const params: unknown[] = [teamName];

  if (options?.fromAgent) {
    query += ' AND from_agent = ?';
    params.push(options.fromAgent);
  }

  if (options?.toAgent) {
    query += ' AND to_agent = ?';
    params.push(options.toAgent);
  }

  query += ' ORDER BY timestamp DESC';

  if (options?.limit) {
    query += ' LIMIT ?';
    params.push(options.limit);
  }

  if (options?.offset) {
    query += ' OFFSET ?';
    params.push(options.offset);
  }

  const stmt = db.prepare(query);
  const rows = stmt.all(...params) as ClaudeMessageRow[];

  return rows.map(rowToMessage);
}

export function getMessageById(teamName: string, messageId: string): ClaudeMessage | null {
  const db = getDatabase();
  const stmt = db.prepare('SELECT * FROM claude_messages WHERE team_name = ? AND message_id = ?');
  const row = stmt.get(teamName, messageId) as ClaudeMessageRow | undefined;

  return row ? rowToMessage(row) : null;
}

/**
 * Bulk operations for efficiency
 */

export function bulkCreateOrUpdateTasks(tasks: ClaudeTask[]): void {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO claude_tasks (team_name, task_id, subject, description, status, owner, active_form, blocks, blocked_by, created_at, updated_at, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(team_name, task_id) DO UPDATE SET
      subject = excluded.subject,
      description = excluded.description,
      status = excluded.status,
      owner = excluded.owner,
      active_form = excluded.active_form,
      blocks = excluded.blocks,
      blocked_by = excluded.blocked_by,
      updated_at = excluded.updated_at,
      metadata = excluded.metadata
  `);

  const transaction = db.transaction((tasks: ClaudeTask[]) => {
    for (const task of tasks) {
      stmt.run(
        task.team_name,
        task.task_id,
        task.subject,
        task.description || null,
        task.status,
        task.owner || null,
        task.active_form || null,
        task.blocks ? JSON.stringify(task.blocks) : null,
        task.blocked_by ? JSON.stringify(task.blocked_by) : null,
        task.created_at,
        task.updated_at,
        task.metadata ? JSON.stringify(task.metadata) : null
      );
    }
  });

  transaction(tasks);
}

export function bulkCreateMessages(messages: ClaudeMessage[]): void {
  const db = getDatabase();
  const stmt = db.prepare(`
    INSERT INTO claude_messages (team_name, message_id, from_agent, to_agent, message_type, summary, content, timestamp, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(team_name, message_id) DO NOTHING
  `);

  const transaction = db.transaction((messages: ClaudeMessage[]) => {
    for (const message of messages) {
      stmt.run(
        message.team_name,
        message.message_id,
        message.from_agent,
        message.to_agent || null,
        message.message_type,
        message.summary || null,
        message.content,
        message.timestamp,
        message.metadata ? JSON.stringify(message.metadata) : null
      );
    }
  });

  transaction(messages);
}
