/**
 * Claude State Store
 *
 * Manages state for Claude Code teams, tasks, and messages using Zustand
 */

import { create } from 'zustand';
import type {
  ClaudeTeam,
  ClaudeTeamDetail,
  ClaudeTask,
  ClaudeMessage,
  LoadingState,
  MessageFilters,
} from '../types/claude';
import type { ClaudeEvent } from '@shared/types/claude-events';
import { claudeApi, ClaudeApiError } from '../services/claude-api';

interface ClaudeState {
  // Teams
  teams: Map<string, ClaudeTeam>;
  teamDetails: Map<string, ClaudeTeamDetail>;
  activeTeam: string | null;
  teamsLoading: LoadingState;

  // Tasks
  tasks: Map<string, ClaudeTask>;
  selectedTask: string | null;
  tasksLoading: LoadingState;

  // Messages
  messages: ClaudeMessage[];
  messageFilters: MessageFilters;
  messagesLoading: LoadingState;
  hasMoreMessages: boolean;

  // Events (for activity feed)
  events: ClaudeEvent[];
  maxEvents: number;

  // Actions - Teams
  fetchTeams: () => Promise<void>;
  fetchTeamDetails: (teamName: string) => Promise<void>;
  setActiveTeam: (teamName: string | null) => void;
  addTeam: (team: ClaudeTeam) => void;
  updateTeam: (teamName: string, updates: Partial<ClaudeTeam>) => void;

  // Actions - Tasks
  fetchTasks: (teamName: string) => Promise<void>;
  setSelectedTask: (taskId: string | null) => void;
  addTask: (task: ClaudeTask) => void;
  updateTask: (taskId: string, updates: Partial<ClaudeTask>) => void;

  // Actions - Messages
  fetchMessages: (teamName: string, options?: { limit?: number; offset?: number }) => Promise<void>;
  loadMoreMessages: () => Promise<void>;
  addMessage: (message: ClaudeMessage) => void;
  setMessageFilters: (filters: MessageFilters) => void;
  clearMessages: () => void;

  // Actions - Events
  addEvent: (event: ClaudeEvent) => void;
  clearEvents: () => void;

  // Utilities
  reset: () => void;
}

const initialState = {
  teams: new Map<string, ClaudeTeam>(),
  teamDetails: new Map<string, ClaudeTeamDetail>(),
  activeTeam: null,
  teamsLoading: { isLoading: false, error: null },
  tasks: new Map<string, ClaudeTask>(),
  selectedTask: null,
  tasksLoading: { isLoading: false, error: null },
  messages: [],
  messageFilters: {},
  messagesLoading: { isLoading: false, error: null },
  hasMoreMessages: false,
  events: [],
  maxEvents: 500, // Cap at 500 events to prevent memory issues
};

export const useClaudeStore = create<ClaudeState>((set, get) => ({
  ...initialState,

  // Team Actions
  fetchTeams: async () => {
    set({ teamsLoading: { isLoading: true, error: null } });

    try {
      const teams = await claudeApi.teams.list();
      const teamsMap = new Map<string, ClaudeTeam>();

      teams.forEach((team) => {
        teamsMap.set(team.team_name, team);
      });

      set({
        teams: teamsMap,
        teamsLoading: { isLoading: false, error: null },
      });
    } catch (error) {
      const errorMessage =
        error instanceof ClaudeApiError
          ? error.message
          : 'Failed to fetch teams';

      set({
        teamsLoading: { isLoading: false, error: errorMessage },
      });
    }
  },

  fetchTeamDetails: async (teamName: string) => {
    set({ teamsLoading: { isLoading: true, error: null } });

    try {
      const teamDetail = await claudeApi.teams.get(teamName);

      set((state) => {
        const newTeamDetails = new Map(state.teamDetails);
        newTeamDetails.set(teamName, teamDetail);

        return {
          teamDetails: newTeamDetails,
          teamsLoading: { isLoading: false, error: null },
        };
      });
    } catch (error) {
      const errorMessage =
        error instanceof ClaudeApiError
          ? error.message
          : 'Failed to fetch team details';

      set({
        teamsLoading: { isLoading: false, error: errorMessage },
      });
    }
  },

  setActiveTeam: (teamName) => {
    set({ activeTeam: teamName, selectedTask: null });

    // Auto-fetch tasks and messages for the selected team
    if (teamName) {
      get().fetchTasks(teamName);
      get().fetchMessages(teamName);
      get().fetchTeamDetails(teamName);
    }
  },

  addTeam: (team) => {
    set((state) => {
      const newTeams = new Map(state.teams);
      newTeams.set(team.team_name, team);
      return { teams: newTeams };
    });
  },

  updateTeam: (teamName, updates) => {
    set((state) => {
      const newTeams = new Map(state.teams);
      const existingTeam = newTeams.get(teamName);

      if (existingTeam) {
        newTeams.set(teamName, { ...existingTeam, ...updates });
      }

      return { teams: newTeams };
    });
  },

  // Task Actions
  fetchTasks: async (teamName: string) => {
    set({ tasksLoading: { isLoading: true, error: null } });

    try {
      const tasks = await claudeApi.tasks.list(teamName);
      const tasksMap = new Map<string, ClaudeTask>();

      tasks.forEach((task) => {
        tasksMap.set(task.task_id, task);
      });

      set({
        tasks: tasksMap,
        tasksLoading: { isLoading: false, error: null },
      });
    } catch (error) {
      const errorMessage =
        error instanceof ClaudeApiError
          ? error.message
          : 'Failed to fetch tasks';

      set({
        tasksLoading: { isLoading: false, error: errorMessage },
      });
    }
  },

  setSelectedTask: (taskId) => {
    set({ selectedTask: taskId });
  },

  addTask: (task) => {
    set((state) => {
      const newTasks = new Map(state.tasks);
      newTasks.set(task.task_id, task);
      return { tasks: newTasks };
    });
  },

  updateTask: (taskId, updates) => {
    set((state) => {
      const newTasks = new Map(state.tasks);
      const existingTask = newTasks.get(taskId);

      if (existingTask) {
        newTasks.set(taskId, { ...existingTask, ...updates });
      }

      return { tasks: newTasks };
    });
  },

  // Message Actions
  fetchMessages: async (teamName: string, options = {}) => {
    set({ messagesLoading: { isLoading: true, error: null } });

    try {
      const { messages, hasMore } = await claudeApi.messages.list(
        teamName,
        options
      );

      set({
        messages,
        hasMoreMessages: hasMore,
        messagesLoading: { isLoading: false, error: null },
      });
    } catch (error) {
      const errorMessage =
        error instanceof ClaudeApiError
          ? error.message
          : 'Failed to fetch messages';

      set({
        messagesLoading: { isLoading: false, error: errorMessage },
      });
    }
  },

  loadMoreMessages: async () => {
    const state = get();

    if (!state.activeTeam || !state.hasMoreMessages || state.messagesLoading.isLoading) {
      return;
    }

    set({ messagesLoading: { isLoading: true, error: null } });

    try {
      const { messages: newMessages, hasMore } = await claudeApi.messages.list(
        state.activeTeam,
        {
          offset: state.messages.length,
          limit: 50,
        }
      );

      set((state) => ({
        messages: [...state.messages, ...newMessages],
        hasMoreMessages: hasMore,
        messagesLoading: { isLoading: false, error: null },
      }));
    } catch (error) {
      const errorMessage =
        error instanceof ClaudeApiError
          ? error.message
          : 'Failed to load more messages';

      set({
        messagesLoading: { isLoading: false, error: errorMessage },
      });
    }
  },

  addMessage: (message) => {
    set((state) => ({
      messages: [message, ...state.messages],
    }));
  },

  setMessageFilters: (filters) => {
    set({ messageFilters: filters });
  },

  clearMessages: () => {
    set({ messages: [], hasMoreMessages: false });
  },

  // Event Actions
  addEvent: (event) => {
    set((state) => {
      const newEvents = [event, ...state.events];
      // Keep only the most recent maxEvents
      if (newEvents.length > state.maxEvents) {
        newEvents.length = state.maxEvents;
      }
      return { events: newEvents };
    });
  },

  clearEvents: () => {
    set({ events: [] });
  },

  // Utilities
  reset: () => {
    set(initialState);
  },
}));
