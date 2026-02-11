/**
 * Task Card Component
 *
 * Individual task card for Kanban board
 */

import React from 'react';
import type { ClaudeTask } from '@shared/types/claude-entities';

interface TaskCardProps {
  task: ClaudeTask;
  isSelected: boolean;
  onSelect: (taskId: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  isSelected,
  onSelect,
}) => {
  const isBlocked = task.blocked_by && task.blocked_by.length > 0;

  return (
    <button
      onClick={() => onSelect(task.task_id)}
      className={`w-full text-left p-3 rounded-lg border-2 transition-all ${
        isSelected
          ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md'
          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start gap-2">
        <span className="text-xs font-mono text-gray-500 dark:text-gray-400 flex-shrink-0">
          #{task.task_id}
        </span>
        {isBlocked && (
          <span
            className="text-xs flex-shrink-0"
            title="Blocked by other tasks"
          >
            🚫
          </span>
        )}
      </div>

      <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1 line-clamp-2">
        {task.subject}
      </h3>

      {task.owner && (
        <div className="flex items-center gap-1 mt-2">
          <span className="text-xs text-gray-600 dark:text-gray-400">👤</span>
          <span className="text-xs text-gray-600 dark:text-gray-400 truncate">
            {task.owner}
          </span>
        </div>
      )}

      {(task.blocks?.length || task.blocked_by?.length) ? (
        <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
          {task.blocked_by && task.blocked_by.length > 0 && (
            <span title={`Blocked by: ${task.blocked_by.join(', ')}`}>
              ⬅️ {task.blocked_by.length}
            </span>
          )}
          {task.blocks && task.blocks.length > 0 && (
            <span title={`Blocks: ${task.blocks.join(', ')}`}>
              ➡️ {task.blocks.length}
            </span>
          )}
        </div>
      ) : null}
    </button>
  );
};
