/**
 * Claude Dashboard Component
 *
 * Main dashboard with 4-panel tmux-inspired layout
 */

import React, { useEffect, useState } from 'react';
import { TeamHierarchyTree } from './TeamHierarchyTree';
import { TaskBoard } from './TaskBoard';
import { ActivityFeed } from './ActivityFeed';
import { MessageViewer } from './MessageViewer';
import { useClaudeSSE } from '../../hooks/useClaudeSSE';
import { useClaudeStore } from '../../store/claude-store';

export const ClaudeDashboard: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const activeTeam = useClaudeStore((state) => state.activeTeam);
  const claudeEvents = useClaudeStore((state) => state.events);
  const fetchTeams = useClaudeStore((state) => state.fetchTeams);

  // Fetch initial data on mount
  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  // Subscribe to Claude SSE events
  useClaudeSSE({
    teamName: activeTeam || undefined,
    onConnect: () => setIsConnected(true),
    onDisconnect: () => setIsConnected(false),
    onError: (error) => console.error('Claude SSE error:', error),
  });

  return (
    <div className="h-screen w-screen overflow-hidden bg-gray-100 dark:bg-gray-950">
      {/* Header bar */}
      <div className="h-14 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            Claude Observer
          </h1>
          <span className="text-xs text-gray-500 dark:text-gray-400">
            Real-time team monitoring
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                isConnected
                  ? 'bg-green-500 animate-pulse'
                  : 'bg-red-500'
              }`}
            />
            <span className="text-xs text-gray-600 dark:text-gray-400">
              {isConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>
      </div>

      {/* Main grid layout */}
      <div className="h-[calc(100vh-3.5rem)] grid grid-cols-12 gap-0">
        {/* Left panel: Team Hierarchy (3 columns) */}
        <div className="col-span-3 overflow-hidden">
          <TeamHierarchyTree />
        </div>

        {/* Right panels: 3x1 grid (9 columns) */}
        <div className="col-span-9 grid grid-rows-3 gap-0">
          {/* Top: Task Board */}
          <div className="row-span-1 overflow-hidden border-b border-gray-200 dark:border-gray-800">
            <TaskBoard />
          </div>

          {/* Middle: Activity Feed */}
          <div className="row-span-1 overflow-hidden border-b border-gray-200 dark:border-gray-800">
            <ActivityFeed events={claudeEvents} autoScroll={true} />
          </div>

          {/* Bottom: Message Viewer */}
          <div className="row-span-1 overflow-hidden">
            <MessageViewer />
          </div>
        </div>
      </div>
    </div>
  );
};
