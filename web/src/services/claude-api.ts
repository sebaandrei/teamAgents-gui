/**
 * Claude API Client
 *
 * Handles all HTTP requests to Claude-specific backend endpoints
 */

import type {
  ClaudeTeam,
  ClaudeTeamDetail,
  ClaudeTask,
  ClaudeMessage,
  ClaudeListTeamsResponse,
  ClaudeGetTeamResponse,
  ClaudeListTasksResponse,
  ClaudeListMessagesResponse,
  ClaudeApiErrorResponse,
} from '@shared/types/claude-entities';

const API_BASE_URL = '/api/claude';

class ClaudeApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: unknown
  ) {
    super(message);
    this.name = 'ClaudeApiError';
  }
}

async function fetchClaudeApi<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => ({}) as ClaudeApiErrorResponse);

      if ('error' in errorData && errorData.error) {
        throw new ClaudeApiError(
          response.status,
          errorData.error.code,
          errorData.error.message,
          errorData.error.details
        );
      }

      throw new ClaudeApiError(
        response.status,
        'UNKNOWN_ERROR',
        `Request failed with status ${response.status}`
      );
    }

    const data = await response.json();

    if (!data.success) {
      const errorResponse = data as ClaudeApiErrorResponse;
      throw new ClaudeApiError(
        response.status,
        errorResponse.error.code,
        errorResponse.error.message,
        errorResponse.error.details
      );
    }

    return data as T;
  } catch (error) {
    if (error instanceof ClaudeApiError) {
      throw error;
    }
    throw new ClaudeApiError(
      0,
      'NETWORK_ERROR',
      error instanceof Error ? error.message : 'Network request failed'
    );
  }
}

export const claudeApi = {
  /**
   * List all Claude teams
   */
  teams: {
    list: async (): Promise<ClaudeTeam[]> => {
      const response = await fetchClaudeApi<ClaudeListTeamsResponse>('/teams', {
        method: 'GET',
      });
      return response.data;
    },

    /**
     * Get detailed team info with members
     */
    get: async (teamName: string): Promise<ClaudeTeamDetail> => {
      const response = await fetchClaudeApi<ClaudeGetTeamResponse>(
        `/teams/${encodeURIComponent(teamName)}`,
        {
          method: 'GET',
        }
      );
      return response.data;
    },
  },

  /**
   * List tasks for a team
   */
  tasks: {
    list: async (teamName: string): Promise<ClaudeTask[]> => {
      const response = await fetchClaudeApi<ClaudeListTasksResponse>(
        `/tasks?team=${encodeURIComponent(teamName)}`,
        {
          method: 'GET',
        }
      );
      return response.data;
    },
  },

  /**
   * List messages for a team
   */
  messages: {
    list: async (
      teamName: string,
      options?: {
        limit?: number;
        offset?: number;
      }
    ): Promise<{ messages: ClaudeMessage[]; hasMore: boolean }> => {
      const params = new URLSearchParams({
        team: teamName,
      });

      if (options?.limit) {
        params.append('limit', String(options.limit));
      }
      if (options?.offset) {
        params.append('offset', String(options.offset));
      }

      const response = await fetchClaudeApi<ClaudeListMessagesResponse>(
        `/messages?${params.toString()}`,
        {
          method: 'GET',
        }
      );

      return {
        messages: response.data,
        hasMore: response.has_more,
      };
    },
  },
};

export { ClaudeApiError };
