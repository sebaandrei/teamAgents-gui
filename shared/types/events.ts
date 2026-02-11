/**
 * Event Schema - Source of Truth
 *
 * All events in the system must follow this schema.
 * Used by both backend (storage/streaming) and frontend (display/filtering).
 */

/**
 * Event types supported by the system
 */
export enum EventType {
  RUN_CREATED = 'RUN_CREATED',
  RUN_UPDATED = 'RUN_UPDATED',
  TASK_CREATED = 'TASK_CREATED',
  TASK_UPDATED = 'TASK_UPDATED',
  AGENT_OUTPUT = 'AGENT_OUTPUT',
  AGENT_ERROR = 'AGENT_ERROR',
  SYSTEM_LOG = 'SYSTEM_LOG'
}

/**
 * Base event structure - all events must extend this
 */
export interface BaseEvent {
  event_id: string;          // UUID
  ts: string;                // ISO8601 timestamp
  run_id: string;            // Associated run
  task_id: string | null;    // Associated task (nullable)
  agent_id: string | null;   // Agent that generated event (nullable for system events)
  type: EventType;           // Event type
  payload: unknown;          // Event-specific data
}

/**
 * Event payload types for each EventType
 */

export interface RunCreatedPayload {
  name: string;
  description?: string;
  status: string;
}

export interface RunUpdatedPayload {
  status?: string;
  metadata?: Record<string, unknown>;
}

export interface TaskCreatedPayload {
  name: string;
  agent_id: string;
  description?: string;
  status: string;
}

export interface TaskUpdatedPayload {
  status?: string;
  metadata?: Record<string, unknown>;
}

export interface AgentOutputPayload {
  message: string;
  level?: 'debug' | 'info' | 'warn' | 'error';
  data?: Record<string, unknown>;
}

export interface AgentErrorPayload {
  error: string;
  stack?: string;
  code?: string;
}

export interface SystemLogPayload {
  message: string;
  level: 'debug' | 'info' | 'warn' | 'error';
  source?: string;
}

/**
 * Typed event interfaces for each event type
 */
export interface RunCreatedEvent extends BaseEvent {
  type: EventType.RUN_CREATED;
  payload: RunCreatedPayload;
}

export interface RunUpdatedEvent extends BaseEvent {
  type: EventType.RUN_UPDATED;
  payload: RunUpdatedPayload;
}

export interface TaskCreatedEvent extends BaseEvent {
  type: EventType.TASK_CREATED;
  payload: TaskCreatedPayload;
}

export interface TaskUpdatedEvent extends BaseEvent {
  type: EventType.TASK_UPDATED;
  payload: TaskUpdatedPayload;
}

export interface AgentOutputEvent extends BaseEvent {
  type: EventType.AGENT_OUTPUT;
  payload: AgentOutputPayload;
}

export interface AgentErrorEvent extends BaseEvent {
  type: EventType.AGENT_ERROR;
  payload: AgentErrorPayload;
}

export interface SystemLogEvent extends BaseEvent {
  type: EventType.SYSTEM_LOG;
  payload: SystemLogPayload;
}

/**
 * Union type of all possible events
 */
export type Event =
  | RunCreatedEvent
  | RunUpdatedEvent
  | TaskCreatedEvent
  | TaskUpdatedEvent
  | AgentOutputEvent
  | AgentErrorEvent
  | SystemLogEvent;

/**
 * Helper type for creating events without event_id and ts (auto-generated)
 */
export type EventInput<T extends Event> = Omit<T, 'event_id' | 'ts'>;
