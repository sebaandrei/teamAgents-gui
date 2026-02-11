/**
 * Task Dependencies Component
 *
 * Shows task dependencies (blocks/blockedBy)
 */

import React from 'react';
import type { ClaudeTask } from '@shared/types/claude-entities';

interface TaskDependenciesProps {
  task: ClaudeTask;
  allTasks: Map<string, ClaudeTask>;
}

export const TaskDependencies: React.FC<TaskDependenciesProps> = ({
  task,
  allTasks,
}) => {
  const blockedByTasks = task.blocked_by
    ?.map((id) => allTasks.get(id))
    .filter((t): t is ClaudeTask => t !== undefined);

  const blocksTasks = task.blocks
    ?.map((id) => allTasks.get(id))
    .filter((t): t is ClaudeTask => t !== undefined);

  if (
    (!blockedByTasks || blockedByTasks.length === 0) &&
    (!blocksTasks || blocksTasks.length === 0)
  ) {
    return null;
  }

  return (
    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
      <h4 className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">
        Dependencies
      </h4>

      {blockedByTasks && blockedByTasks.length > 0 && (
        <div className="mb-3">
          <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
            ⬅️ Blocked by:
          </div>
          <div className="space-y-1">
            {blockedByTasks.map((t) => (
              <div
                key={t.task_id}
                className="text-xs bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 px-2 py-1 rounded"
              >
                #{t.task_id} - {t.subject}
              </div>
            ))}
          </div>
        </div>
      )}

      {blocksTasks && blocksTasks.length > 0 && (
        <div>
          <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
            ➡️ Blocks:
          </div>
          <div className="space-y-1">
            {blocksTasks.map((t) => (
              <div
                key={t.task_id}
                className="text-xs bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 px-2 py-1 rounded"
              >
                #{t.task_id} - {t.subject}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
