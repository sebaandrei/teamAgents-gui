/**
 * Main App Component
 *
 * Routes between original dashboard and Claude observer
 */

import { useEffect, useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { useStore } from './store';
import { api } from './services/api';
import { useSSE } from './hooks/useSSE';
import { RunList } from './components/RunList';
import { TaskList } from './components/TaskList';
import { OutputPanel } from './components/OutputPanel';
import { ConnectionStatus } from './components/ConnectionStatus';
import { ClaudeDashboard } from './components/claude/ClaudeDashboard';
import { EventType } from '@shared/types/events';
import type { Event } from '@shared/types/events';

function App() {
  const [view, setView] = useState<'original' | 'claude'>('claude');
  const setRuns = useStore((state) => state.setRuns);
  const addEvent = useStore((state) => state.addEvent);
  const setConnected = useStore((state) => state.setConnected);
  const updateRun = useStore((state) => state.updateRun);
  const updateTask = useStore((state) => state.updateTask);

  // Load initial runs
  useEffect(() => {
    const loadRuns = async () => {
      try {
        const runs = await api.runs.list();
        setRuns(runs);
      } catch (error) {
        console.error('Failed to load runs:', error);
      }
    };

    loadRuns();
  }, [setRuns]);

  // Handle incoming SSE events
  const handleEvent = (event: Event) => {
    addEvent(event);

    // Update local state based on event type
    if (event.type === EventType.RUN_UPDATED && event.payload) {
      const { status, metadata } = event.payload as { status?: string; metadata?: Record<string, unknown> };
      updateRun(event.run_id, { status: status as any, metadata });
    }

    if (event.type === EventType.TASK_UPDATED && event.task_id && event.payload) {
      const { status, metadata } = event.payload as { status?: string; metadata?: Record<string, unknown> };
      updateTask(event.task_id, { status: status as any, metadata });
    }
  };

  // Subscribe to SSE stream
  useSSE({
    onEvent: handleEvent,
    onConnect: () => {
      console.log('SSE connected');
      setConnected(true);
    },
    onDisconnect: () => {
      console.log('SSE disconnected');
      setConnected(false);
    },
    onError: (error) => {
      console.error('SSE error:', error);
    },
  });

  // Render Claude dashboard if in Claude view
  if (view === 'claude') {
    return (
      <>
        <Toaster position="top-right" />
        <ClaudeDashboard />
      </>
    );
  }

  // Original dashboard
  return (
    <div className="h-screen flex flex-col bg-gray-100">
      <Toaster position="top-right" />

      {/* Header */}
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">TeamAgents GUI</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setView('claude')}
            className="px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
          >
            Claude Observer
          </button>
          <ConnectionStatus />
        </div>
      </header>

      {/* Three-panel layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Runs */}
        <div className="w-80 bg-white border-r flex-shrink-0 overflow-hidden">
          <RunList />
        </div>

        {/* Middle Panel - Tasks */}
        <div className="w-80 bg-white border-r flex-shrink-0 overflow-hidden">
          <TaskList />
        </div>

        {/* Right Panel - Output */}
        <div className="flex-1 bg-white overflow-hidden">
          <OutputPanel />
        </div>
      </div>
    </div>
  );
}

export default App;
