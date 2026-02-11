/**
 * API Contract Types
 *
 * Defines request/response types for all REST API endpoints
 */

import { Run, Task, CreateRunInput, UpdateRunInput, CreateTaskInput, UpdateTaskInput } from './entities';
import { Event, EventType } from './events';

/**
 * Standard API response wrapper
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
}

/**
 * API error structure
 */
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  limit?: number;
  offset?: number;
}

/**
 * Run API endpoints
 */

// POST /api/runs
export interface CreateRunRequest {
  name: string;
  description?: string;
}
export type CreateRunResponse = ApiResponse<Run>;

// GET /api/runs
export interface ListRunsRequest extends PaginationParams {
  status?: string;
}
export type ListRunsResponse = ApiResponse<Run[]>;

// GET /api/runs/:id
export interface GetRunRequest {
  id: string;
}
export type GetRunResponse = ApiResponse<Run>;

// PATCH /api/runs/:id
export interface UpdateRunRequest {
  id: string;
  status?: string;
  metadata?: Record<string, unknown>;
}
export type UpdateRunResponse = ApiResponse<Run>;

/**
 * Task API endpoints
 */

// POST /api/runs/:runId/tasks
export interface CreateTaskRequest {
  runId: string;
  name: string;
  agent_id: string;
  description?: string;
}
export type CreateTaskResponse = ApiResponse<Task>;

// GET /api/runs/:runId/tasks
export interface ListTasksRequest extends PaginationParams {
  runId: string;
  status?: string;
  agent_id?: string;
}
export type ListTasksResponse = ApiResponse<Task[]>;

// GET /api/tasks/:id
export interface GetTaskRequest {
  id: string;
}
export type GetTaskResponse = ApiResponse<Task>;

// PATCH /api/tasks/:id
export interface UpdateTaskRequest {
  id: string;
  status?: string;
  metadata?: Record<string, unknown>;
}
export type UpdateTaskResponse = ApiResponse<Task>;

/**
 * Event API endpoints
 */

// GET /api/events
export interface QueryEventsRequest extends PaginationParams {
  run_id?: string;
  task_id?: string;
  agent_id?: string;
  type?: EventType;
  from?: string;  // ISO8601 timestamp
  to?: string;    // ISO8601 timestamp
}
export type QueryEventsResponse = ApiResponse<Event[]>;

// POST /api/events (for testing/simulation)
export interface CreateEventRequest {
  run_id: string;
  task_id?: string;
  agent_id?: string;
  type: EventType;
  payload: Record<string, unknown>;
}
export type CreateEventResponse = ApiResponse<Event>;

/**
 * SSE Stream types
 */

// GET /events/stream
export interface StreamEventsRequest {
  run_id?: string;  // Filter by run (optional)
}

/**
 * SSE message format
 */
export interface SSEMessage {
  event: string;     // Event type (e.g., 'message', 'error', 'heartbeat')
  data: string;      // JSON-stringified Event object
  id?: string;       // Last event ID for reconnection
}

/**
 * Health check endpoint
 */

// GET /api/health
export interface HealthCheckResponse {
  status: 'ok' | 'degraded' | 'down';
  timestamp: string;
  version?: string;
  uptime?: number;
}
