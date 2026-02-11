/**
 * Core Entity Types
 *
 * Defines the main entities in the system: Run, Task, Agent
 */

/**
 * Run status values
 */
export enum RunStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

/**
 * Task status values
 */
export enum TaskStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

/**
 * Run entity - represents a coordinated execution session
 */
export interface Run {
  id: string;                    // UUID
  name: string;                  // Human-readable name
  description?: string;          // Optional description
  status: RunStatus;             // Current status
  created_at: string;            // ISO8601 timestamp
  updated_at: string;            // ISO8601 timestamp
  metadata?: Record<string, unknown>; // Additional data
}

/**
 * Task entity - represents work assigned to an agent within a run
 */
export interface Task {
  id: string;                    // UUID
  run_id: string;                // Parent run
  name: string;                  // Task name
  description?: string;          // Task description
  agent_id: string;              // Assigned agent
  status: TaskStatus;            // Current status
  created_at: string;            // ISO8601 timestamp
  updated_at: string;            // ISO8601 timestamp
  metadata?: Record<string, unknown>; // Additional data
}

/**
 * Agent entity - represents an agent that can execute tasks
 */
export interface Agent {
  id: string;                    // Unique agent identifier
  name: string;                  // Human-readable name
  type: string;                  // Agent type/role
  status: AgentStatus;           // Current status
  created_at: string;            // ISO8601 timestamp
  metadata?: Record<string, unknown>; // Additional data
}

/**
 * Agent status values
 */
export enum AgentStatus {
  IDLE = 'idle',
  ACTIVE = 'active',
  DISCONNECTED = 'disconnected'
}

/**
 * Input types for creating entities (without auto-generated fields)
 */
export type CreateRunInput = Pick<Run, 'name' | 'description'>;
export type UpdateRunInput = Partial<Pick<Run, 'status' | 'metadata'>>;

export type CreateTaskInput = Pick<Task, 'name' | 'agent_id' | 'description'>;
export type UpdateTaskInput = Partial<Pick<Task, 'status' | 'metadata'>>;
