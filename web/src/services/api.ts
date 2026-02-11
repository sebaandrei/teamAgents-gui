/**
 * REST API Client
 *
 * Handles all HTTP requests to the backend API
 */

import type { Run, Task } from '@shared/types/entities';
import type { Event } from '@shared/types/events';
import type {
  CreateRunRequest,
  CreateRunResponse,
  ListRunsResponse,
  GetRunResponse,
  UpdateRunRequest,
  UpdateRunResponse,
  CreateTaskRequest,
  CreateTaskResponse,
  ListTasksResponse,
  GetTaskResponse,
  UpdateTaskRequest,
  UpdateTaskResponse,
  QueryEventsRequest,
  QueryEventsResponse,
  HealthCheckResponse,
} from '@shared/types/api';

const API_BASE_URL = '/api';

class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchApi<T>(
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
      const errorData = await response.json().catch(() => ({}));
      throw new ApiError(
        response.status,
        errorData.error?.code || 'UNKNOWN_ERROR',
        errorData.error?.message || `Request failed with status ${response.status}`,
        errorData.error?.details
      );
    }

    const data = await response.json();

    if (!data.success) {
      throw new ApiError(
        response.status,
        data.error?.code || 'UNKNOWN_ERROR',
        data.error?.message || 'Request was not successful',
        data.error?.details
      );
    }

    return data.data;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      error instanceof Error ? error.message : 'Network request failed'
    );
  }
}

export const api = {
  // Run endpoints
  runs: {
    create: async (input: CreateRunRequest): Promise<Run> => {
      return fetchApi<Run>('/runs', {
        method: 'POST',
        body: JSON.stringify(input),
      });
    },

    list: async (): Promise<Run[]> => {
      return fetchApi<Run[]>('/runs', {
        method: 'GET',
      });
    },

    get: async (id: string): Promise<Run> => {
      return fetchApi<Run>(`/runs/${id}`, {
        method: 'GET',
      });
    },

    update: async (id: string, input: Omit<UpdateRunRequest, 'id'>): Promise<Run> => {
      return fetchApi<Run>(`/runs/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
    },
  },

  // Task endpoints
  tasks: {
    create: async (runId: string, input: Omit<CreateTaskRequest, 'runId'>): Promise<Task> => {
      return fetchApi<Task>(`/runs/${runId}/tasks`, {
        method: 'POST',
        body: JSON.stringify(input),
      });
    },

    list: async (runId: string): Promise<Task[]> => {
      return fetchApi<Task[]>(`/runs/${runId}/tasks`, {
        method: 'GET',
      });
    },

    get: async (id: string): Promise<Task> => {
      return fetchApi<Task>(`/tasks/${id}`, {
        method: 'GET',
      });
    },

    update: async (id: string, input: Omit<UpdateTaskRequest, 'id'>): Promise<Task> => {
      return fetchApi<Task>(`/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(input),
      });
    },
  },

  // Event endpoints
  events: {
    query: async (params: QueryEventsRequest): Promise<Event[]> => {
      const searchParams = new URLSearchParams();

      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, String(value));
        }
      });

      const queryString = searchParams.toString();
      const endpoint = queryString ? `/events?${queryString}` : '/events';

      return fetchApi<Event[]>(endpoint, {
        method: 'GET',
      });
    },
  },

  // Health check
  health: async (): Promise<HealthCheckResponse> => {
    return fetchApi<HealthCheckResponse>('/health', {
      method: 'GET',
    });
  },
};

export { ApiError };
