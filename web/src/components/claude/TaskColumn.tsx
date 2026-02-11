/**
 * Task Column Component
 *
 * Column in Kanban board for a specific status
 */

import React from 'react';
import { TaskCard } from './TaskCard';
import type { ClaudeTask } from '@shared/types/claude-entities';

interface TaskColumnProps {
  title: string;
  status: 'pending' | 'in_progress' | 'completed';
  tasks: ClaudeTask[];
  selectedTaskId: string | null;
  onSelectTask: (taskId: string) => void;
  color: string;
}

export const TaskColumn: React.FC<TaskColumnProps> = ({
  title,
  status,
  tasks,
  selectedTaskId,
  onSelectTask,
  color,
}) => {
  const filteredTasks = tasks.filter((t) => t.status === status);

  const colorClasses = {
    blue: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800',
    yellow:
      'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800',
    green:
      'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800',
  };

  const colorClass = colorClasses[color as keyof typeof colorClasses] || colorClasses.blue;

  return (
    <div className="flex flex-col min-w-[280px] flex-1">
      <div
        className={`flex items-center justify-between px-3 py-2 border-2 rounded-t-lg ${colorClass}`}
      >
        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
          {title}
        </h3>
        <span className="text-xs font-medium text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 px-2 py-0.5 rounded-full">
          {filteredTasks.length}
        </span>
      </div>

      <div className="flex-1 bg-gray-50 dark:bg-gray-900 border-x-2 border-b-2 border-gray-200 dark:border-gray-700 rounded-b-lg p-2 space-y-2 overflow-y-auto">
        {filteredTasks.length === 0 ? (
          <div className="flex items-center justify-center h-24 text-xs text-gray-400 dark:text-gray-500">
            No tasks
          </div>
        ) : (
          filteredTasks.map((task) => (
            <TaskCard
              key={task.task_id}
              task={task}
              isSelected={selectedTaskId === task.task_id}
              onSelect={onSelectTask}
            />
          ))
        )}
      </div>
    </div>
  );
};
