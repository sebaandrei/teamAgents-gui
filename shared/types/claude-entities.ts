/**
 * Claude Entity Types
 *
 * Shared types for Claude Code teams, members, tasks, and messages
 * Used by both API contracts and frontend
 */

/**
 * Claude Team
 */
export interface ClaudeTeam {
  team_name: string;
  description?: string;
  created_at: string;
  member_count: number;
  metadata?: Record<string, unknown>;
}

/**
 * Claude Team with members (detailed view)
 */
export interface ClaudeTeamDetail extends ClaudeTeam {
  members: ClaudeMember[];
}

/**
 * Claude Team Member
 */
export interface ClaudeMember {
  agent_id: string;
  name: string;
  agent_type?: string;
  role?: string;
  status?: string;
  created_at: string;
  metadata?: Record<string, unknown>;
}

/**
 * Claude Task
 */
export interface ClaudeTask {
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

/**
 * Claude Message
 */
export interface ClaudeMessage {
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
 * API Response types
 */

export interface ClaudeListTeamsResponse {
  success: boolean;
  data: ClaudeTeam[];
  count: number;
}

export interface ClaudeGetTeamResponse {
  success: boolean;
  data: ClaudeTeamDetail;
}

export interface ClaudeListTasksResponse {
  success: boolean;
  data: ClaudeTask[];
  count: number;
  team_name: string;
}

export interface ClaudeListMessagesResponse {
  success: boolean;
  data: ClaudeMessage[];
  count: number;
  team_name: string;
  has_more: boolean;
}

/**
 * API Error Response
 */
export interface ClaudeApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}
