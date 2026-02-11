/**
 * Claude Code Event Types
 *
 * Event types specific to Claude Code team monitoring
 */

/**
 * Claude-specific event types
 */
export enum ClaudeEventType {
  CLAUDE_TEAM_CREATED = 'CLAUDE_TEAM_CREATED',
  CLAUDE_TEAM_UPDATED = 'CLAUDE_TEAM_UPDATED',
  CLAUDE_TEAM_DELETED = 'CLAUDE_TEAM_DELETED',
  CLAUDE_MEMBER_JOINED = 'CLAUDE_MEMBER_JOINED',
  CLAUDE_MEMBER_LEFT = 'CLAUDE_MEMBER_LEFT',
  CLAUDE_MEMBER_UPDATED = 'CLAUDE_MEMBER_UPDATED',
  CLAUDE_TASK_CREATED = 'CLAUDE_TASK_CREATED',
  CLAUDE_TASK_UPDATED = 'CLAUDE_TASK_UPDATED',
  CLAUDE_TASK_DELETED = 'CLAUDE_TASK_DELETED',
  CLAUDE_MESSAGE_SENT = 'CLAUDE_MESSAGE_SENT'
}

/**
 * Base Claude event structure
 * All Claude events include team_name instead of run_id
 */
export interface ClaudeBaseEvent {
  event_id: string;          // UUID
  ts: string;                // ISO8601 timestamp
  team_name: string;         // Claude team name
  type: ClaudeEventType;     // Event type
  payload: unknown;          // Event-specific data
}

/**
 * Claude event payload types
 */

export interface ClaudeTeamCreatedPayload {
  team_name: string;
  description?: string;
  created_at: string;
  member_count: number;
}

export interface ClaudeTeamUpdatedPayload {
  team_name: string;
  description?: string;
  member_count?: number;
}

export interface ClaudeTeamDeletedPayload {
  team_name: string;
}

export interface ClaudeMemberJoinedPayload {
  agent_id: string;
  name: string;
  agent_type?: string;
  role?: string;
  joined_at: string;
}

export interface ClaudeMemberLeftPayload {
  agent_id: string;
  name: string;
}

export interface ClaudeMemberUpdatedPayload {
  agent_id: string;
  name: string;
  agent_type?: string;
  role?: string;
  status?: string;
}

export interface ClaudeTaskCreatedPayload {
  task_id: string;
  subject: string;
  description?: string;
  status: string;
  owner?: string;
  created_at: string;
}

export interface ClaudeTaskUpdatedPayload {
  task_id: string;
  subject?: string;
  status?: string;
  owner?: string;
  blocks?: string[];
  blocked_by?: string[];
  updated_at: string;
}

export interface ClaudeTaskDeletedPayload {
  task_id: string;
}

export interface ClaudeMessageSentPayload {
  message_id: string;
  from_agent: string;
  to_agent?: string;
  message_type: string;
  summary?: string;
  content: string;
  timestamp: string;
}

/**
 * Typed Claude event interfaces
 */

export interface ClaudeTeamCreatedEvent extends ClaudeBaseEvent {
  type: ClaudeEventType.CLAUDE_TEAM_CREATED;
  payload: ClaudeTeamCreatedPayload;
}

export interface ClaudeTeamUpdatedEvent extends ClaudeBaseEvent {
  type: ClaudeEventType.CLAUDE_TEAM_UPDATED;
  payload: ClaudeTeamUpdatedPayload;
}

export interface ClaudeTeamDeletedEvent extends ClaudeBaseEvent {
  type: ClaudeEventType.CLAUDE_TEAM_DELETED;
  payload: ClaudeTeamDeletedPayload;
}

export interface ClaudeMemberJoinedEvent extends ClaudeBaseEvent {
  type: ClaudeEventType.CLAUDE_MEMBER_JOINED;
  payload: ClaudeMemberJoinedPayload;
}

export interface ClaudeMemberLeftEvent extends ClaudeBaseEvent {
  type: ClaudeEventType.CLAUDE_MEMBER_LEFT;
  payload: ClaudeMemberLeftPayload;
}

export interface ClaudeMemberUpdatedEvent extends ClaudeBaseEvent {
  type: ClaudeEventType.CLAUDE_MEMBER_UPDATED;
  payload: ClaudeMemberUpdatedPayload;
}

export interface ClaudeTaskCreatedEvent extends ClaudeBaseEvent {
  type: ClaudeEventType.CLAUDE_TASK_CREATED;
  payload: ClaudeTaskCreatedPayload;
}

export interface ClaudeTaskUpdatedEvent extends ClaudeBaseEvent {
  type: ClaudeEventType.CLAUDE_TASK_UPDATED;
  payload: ClaudeTaskUpdatedPayload;
}

export interface ClaudeTaskDeletedEvent extends ClaudeBaseEvent {
  type: ClaudeEventType.CLAUDE_TASK_DELETED;
  payload: ClaudeTaskDeletedPayload;
}

export interface ClaudeMessageSentEvent extends ClaudeBaseEvent {
  type: ClaudeEventType.CLAUDE_MESSAGE_SENT;
  payload: ClaudeMessageSentPayload;
}

/**
 * Union type of all Claude events
 */
export type ClaudeEvent =
  | ClaudeTeamCreatedEvent
  | ClaudeTeamUpdatedEvent
  | ClaudeTeamDeletedEvent
  | ClaudeMemberJoinedEvent
  | ClaudeMemberLeftEvent
  | ClaudeMemberUpdatedEvent
  | ClaudeTaskCreatedEvent
  | ClaudeTaskUpdatedEvent
  | ClaudeTaskDeletedEvent
  | ClaudeMessageSentEvent;

/**
 * Helper type for creating Claude events without event_id and ts (auto-generated)
 */
export type ClaudeEventInput<T extends ClaudeEvent> = Omit<T, 'event_id' | 'ts'>;
