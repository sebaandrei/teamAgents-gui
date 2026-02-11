/**
 * Activity Item Component
 *
 * Individual event item in activity feed
 */

import React from 'react';
import type { ClaudeEvent, ClaudeEventType } from '@shared/types/claude-events';

interface ActivityItemProps {
  event: ClaudeEvent;
}

const getEventIcon = (type: ClaudeEventType): string => {
  switch (type) {
    case 'CLAUDE_TEAM_CREATED':
      return '🎬';
    case 'CLAUDE_TEAM_UPDATED':
      return '🔄';
    case 'CLAUDE_TEAM_DELETED':
      return '🗑️';
    case 'CLAUDE_MEMBER_JOINED':
      return '👤';
    case 'CLAUDE_MEMBER_LEFT':
      return '👋';
    case 'CLAUDE_MEMBER_UPDATED':
      return '✏️';
    case 'CLAUDE_TASK_CREATED':
      return '📝';
    case 'CLAUDE_TASK_UPDATED':
      return '📋';
    case 'CLAUDE_TASK_DELETED':
      return '❌';
    case 'CLAUDE_MESSAGE_SENT':
      return '💬';
    default:
      return '📌';
  }
};

const getEventColor = (type: ClaudeEventType): string => {
  switch (type) {
    case 'CLAUDE_TEAM_CREATED':
      return 'bg-blue-100 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800';
    case 'CLAUDE_TEAM_UPDATED':
    case 'CLAUDE_TEAM_DELETED':
      return 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700';
    case 'CLAUDE_MEMBER_JOINED':
      return 'bg-green-100 dark:bg-green-900/30 border-green-200 dark:border-green-800';
    case 'CLAUDE_MEMBER_LEFT':
      return 'bg-red-100 dark:bg-red-900/30 border-red-200 dark:border-red-800';
    case 'CLAUDE_MEMBER_UPDATED':
      return 'bg-yellow-100 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800';
    case 'CLAUDE_TASK_CREATED':
      return 'bg-purple-100 dark:bg-purple-900/30 border-purple-200 dark:border-purple-800';
    case 'CLAUDE_TASK_UPDATED':
      return 'bg-indigo-100 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-800';
    case 'CLAUDE_TASK_DELETED':
      return 'bg-red-100 dark:bg-red-900/30 border-red-200 dark:border-red-800';
    case 'CLAUDE_MESSAGE_SENT':
      return 'bg-cyan-100 dark:bg-cyan-900/30 border-cyan-200 dark:border-cyan-800';
    default:
      return 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700';
  }
};

const formatTimestamp = (ts: string): string => {
  const date = new Date(ts);
  return date.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

const getEventDescription = (event: ClaudeEvent): string => {
  switch (event.type) {
    case 'CLAUDE_TEAM_CREATED':
      return `Team "${event.payload.team_name}" created`;
    case 'CLAUDE_TEAM_UPDATED':
      return `Team "${event.payload.team_name}" updated`;
    case 'CLAUDE_TEAM_DELETED':
      return `Team "${event.payload.team_name}" deleted`;
    case 'CLAUDE_MEMBER_JOINED':
      return `${event.payload.name} joined`;
    case 'CLAUDE_MEMBER_LEFT':
      return `${event.payload.name} left`;
    case 'CLAUDE_MEMBER_UPDATED':
      return `${event.payload.name} updated`;
    case 'CLAUDE_TASK_CREATED':
      return `Task #${event.payload.task_id}: ${event.payload.subject}`;
    case 'CLAUDE_TASK_UPDATED':
      return `Task #${event.payload.task_id} ${event.payload.status ? `→ ${event.payload.status}` : 'updated'}`;
    case 'CLAUDE_TASK_DELETED':
      return `Task #${event.payload.task_id} deleted`;
    case 'CLAUDE_MESSAGE_SENT':
      return `${event.payload.from_agent}${event.payload.to_agent ? ` → ${event.payload.to_agent}` : ''}: ${event.payload.summary || 'Message sent'}`;
    default:
      return 'Unknown event';
  }
};

export const ActivityItem: React.FC<ActivityItemProps> = ({ event }) => {
  const icon = getEventIcon(event.type);
  const colorClass = getEventColor(event.type);
  const timestamp = formatTimestamp(event.ts);
  const description = getEventDescription(event);
  const eventTypeName = event.type.replace('CLAUDE_', '').replace(/_/g, ' ');

  return (
    <div
      className={`flex gap-3 p-3 border rounded-lg ${colorClass}`}
    >
      <div className="flex-shrink-0">
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs font-mono text-gray-600 dark:text-gray-400">
            {timestamp}
          </span>
          <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase">
            {eventTypeName}
          </span>
        </div>
        <p className="text-sm text-gray-900 dark:text-gray-100">
          {description}
        </p>
      </div>
    </div>
  );
};
