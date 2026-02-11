/**
 * Task Board Component
 *
 * Kanban-style board showing tasks in columns by status
 */

import React from 'react';
import { TaskColumn } from './TaskColumn';
import { TaskDependencies } from './TaskDependencies';
import { useClaudeStore } from '../../store/claude-store';

export const TaskBoard: React.FC = () => {
  const tasks = useClaudeStore((state) => state.tasks);
  const selectedTask = useClaudeStore((state) => state.selectedTask);
  const tasksLoading = useClaudeStore((state) => state.tasksLoading);
  const activeTeam = useClaudeStore((state) => state.activeTeam);
  const setSelectedTask = useClaudeStore((state) => state.setSelectedTask);

  const tasksArray = Array.from(tasks.values());
  const selectedTaskData = selectedTask ? tasks.get(selectedTask) : null;

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
      <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200 dark:border-gray-800">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Task Board
        </h2>
        {activeTeam && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            {tasksArray.length} {tasksArray.length === 1 ? 'task' : 'tasks'}
          </p>
        )}
      </div>

      {!activeTeam ? (
        <div className="flex-1 flex items-center justify-center text-center px-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Select a team to view tasks
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              Choose a team from the left panel
            </p>
          </div>
        </div>
      ) : (
        <div className="flex-1 overflow-hidden flex flex-col">
          {tasksLoading.isLoading && tasksArray.length === 0 && (
            <div className="flex items-center justify-center h-32 text-sm text-gray-500 dark:text-gray-400">
              Loading tasks...
            </div>
          )}

          {tasksLoading.error && (
            <div className="m-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-sm text-red-800 dark:text-red-200">
                {tasksLoading.error}
              </p>
            </div>
          )}

          {!tasksLoading.isLoading &&
            !tasksLoading.error &&
            tasksArray.length === 0 && (
              <div className="flex-1 flex items-center justify-center text-center px-4">
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    No tasks found
                  </p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                    Tasks will appear here when created
                  </p>
                </div>
              </div>
            )}

          {tasksArray.length > 0 && (
            <>
              <div className="flex-1 overflow-x-auto overflow-y-hidden">
                <div className="flex gap-3 p-3 h-full min-w-min">
                  <TaskColumn
                    title="Pending"
                    status="pending"
                    tasks={tasksArray}
                    selectedTaskId={selectedTask}
                    onSelectTask={setSelectedTask}
                    color="blue"
                  />
                  <TaskColumn
                    title="In Progress"
                    status="in_progress"
                    tasks={tasksArray}
                    selectedTaskId={selectedTask}
                    onSelectTask={setSelectedTask}
                    color="yellow"
                  />
                  <TaskColumn
                    title="Completed"
                    status="completed"
                    tasks={tasksArray}
                    selectedTaskId={selectedTask}
                    onSelectTask={setSelectedTask}
                    color="green"
                  />
                </div>
              </div>

              {selectedTaskData && (
                <div className="flex-shrink-0 border-t border-gray-200 dark:border-gray-800 p-4 bg-gray-50 dark:bg-gray-900">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2">
                    Task Details
                  </h3>
                  <div className="space-y-2">
                    <div>
                      <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
                        #{selectedTaskData.task_id}
                      </span>
                      <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 mt-1">
                        {selectedTaskData.subject}
                      </h4>
                    </div>
                    {selectedTaskData.description && (
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {selectedTaskData.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-gray-600 dark:text-gray-400">
                      {selectedTaskData.owner && (
                        <span>Owner: {selectedTaskData.owner}</span>
                      )}
                      <span className="capitalize">
                        Status: {selectedTaskData.status.replace('_', ' ')}
                      </span>
                    </div>
                    <TaskDependencies
                      task={selectedTaskData}
                      allTasks={tasks}
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
