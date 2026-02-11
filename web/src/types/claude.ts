/**
 * Frontend-specific Claude types
 *
 * Re-exports from shared types plus frontend-specific extensions
 */

export type {
  ClaudeTeam,
  ClaudeTeamDetail,
  ClaudeMember,
  ClaudeTask,
  ClaudeMessage,
  ClaudeListTeamsResponse,
  ClaudeGetTeamResponse,
  ClaudeListTasksResponse,
  ClaudeListMessagesResponse,
  ClaudeApiErrorResponse,
} from '@shared/types/claude-entities';

/**
 * Frontend loading states
 */
export interface LoadingState {
  isLoading: boolean;
  error: string | null;
}

/**
 * Frontend filters for messages
 */
export interface MessageFilters {
  fromAgent?: string | null;
  toAgent?: string | null;
  messageType?: string | null;
}
