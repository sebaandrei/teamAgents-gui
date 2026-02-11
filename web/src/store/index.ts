/**
 * Global State Store
 *
 * Manages application state using Zustand
 */

import { create } from 'zustand';
import type { Run, Task } from '@shared/types/entities';
import type { Event, EventType } from '@shared/types/events';

interface AppState {
  // Runs
  runs: Run[];
  selectedRunId: string | null;
  setRuns: (runs: Run[]) => void;
  addRun: (run: Run) => void;
  updateRun: (id: string, updates: Partial<Run>) => void;
  selectRun: (id: string | null) => void;

  // Tasks
  tasks: Task[];
  selectedTaskId: string | null;
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  selectTask: (id: string | null) => void;

  // Events
  events: Event[];
  maxEvents: number;
  addEvent: (event: Event) => void;
  setEvents: (events: Event[]) => void;
  clearEvents: () => void;

  // Filters
  filters: {
    agentId: string | null;
    taskId: string | null;
    eventType: EventType | null;
  };
  setFilter: (key: keyof AppState['filters'], value: string | null) => void;
  clearFilters: () => void;

  // Connection status
  isConnected: boolean;
  setConnected: (connected: boolean) => void;
}

const MAX_EVENTS_IN_MEMORY = 500;

export const useStore = create<AppState>((set, get) => ({
  // Runs
  runs: [],
  selectedRunId: null,
  setRuns: (runs) => set({ runs }),
  addRun: (run) => set((state) => ({ runs: [run, ...state.runs] })),
  updateRun: (id, updates) =>
    set((state) => ({
      runs: state.runs.map((run) =>
        run.id === id ? { ...run, ...updates } : run
      ),
    })),
  selectRun: (id) => set({ selectedRunId: id, selectedTaskId: null }),

  // Tasks
  tasks: [],
  selectedTaskId: null,
  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((state) => ({ tasks: [task, ...state.tasks] })),
  updateTask: (id, updates) =>
    set((state) => ({
      tasks: state.tasks.map((task) =>
        task.id === id ? { ...task, ...updates } : task
      ),
    })),
  selectTask: (id) => set({ selectedTaskId: id }),

  // Events
  events: [],
  maxEvents: MAX_EVENTS_IN_MEMORY,
  addEvent: (event) =>
    set((state) => {
      const newEvents = [event, ...state.events];
      // Keep only the most recent events
      if (newEvents.length > state.maxEvents) {
        return { events: newEvents.slice(0, state.maxEvents) };
      }
      return { events: newEvents };
    }),
  setEvents: (events) => set({ events }),
  clearEvents: () => set({ events: [] }),

  // Filters
  filters: {
    agentId: null,
    taskId: null,
    eventType: null,
  },
  setFilter: (key, value) =>
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    })),
  clearFilters: () =>
    set({
      filters: {
        agentId: null,
        taskId: null,
        eventType: null,
      },
    }),

  // Connection status
  isConnected: false,
  setConnected: (connected) => set({ isConnected: connected }),
}));

// Export Claude store
export { useClaudeStore } from './claude-store';
