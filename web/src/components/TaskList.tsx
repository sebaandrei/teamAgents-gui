/**
 * TaskList Component
 *
 * Displays tasks for the selected run in the middle panel
 */

import { useState, useEffect } from 'react';
import { useStore } from '@/store';
import { api } from '@/services/api';
import { Button } from './Button';
import { StatusBadge } from './StatusBadge';
import toast from 'react-hot-toast';

export function TaskList() {
  const selectedRunId = useStore((state) => state.selectedRunId);
  const tasks = useStore((state) => state.tasks);
  const setTasks = useStore((state) => state.setTasks);
  const addTask = useStore((state) => state.addTask);
  const selectedTaskId = useStore((state) => state.selectedTaskId);
  const selectTask = useStore((state) => state.selectTask);

  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [taskName, setTaskName] = useState('');
  const [taskDescription, setTaskDescription] = useState('');
  const [agentId, setAgentId] = useState('');

  // Load tasks when run is selected
  useEffect(() => {
    if (!selectedRunId) {
      setTasks([]);
      return;
    }

    const loadTasks = async () => {
      setIsLoading(true);
      try {
        const tasksData = await api.tasks.list(selectedRunId);
        setTasks(tasksData);
      } catch (error) {
        toast.error('Failed to load tasks');
      } finally {
        setIsLoading(false);
      }
    };

    loadTasks();
  }, [selectedRunId, setTasks]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedRunId) {
      toast.error('No run selected');
      return;
    }

    if (!taskName.trim()) {
      toast.error('Task name is required');
      return;
    }

    if (!agentId.trim()) {
      toast.error('Agent ID is required');
      return;
    }

    setIsCreating(true);

    try {
      const newTask = await api.tasks.create(selectedRunId, {
        name: taskName.trim(),
        agent_id: agentId.trim(),
        description: taskDescription.trim() || undefined,
      });

      addTask(newTask);
      toast.success('Task created successfully');

      // Reset form
      setTaskName('');
      setTaskDescription('');
      setAgentId('');
      setShowForm(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create task');
    } finally {
      setIsCreating(false);
    }
  };

  const filteredTasks = tasks.filter((task) => task.run_id === selectedRunId);

  if (!selectedRunId) {
    return (
      <div className="flex flex-col h-full">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold">Tasks</h2>
        </div>
        <div className="flex-1 flex items-center justify-center text-gray-500">
          Select a run to view tasks
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">Tasks</h2>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'New Task'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreateTask} className="p-4 border-b bg-gray-50">
          <div className="space-y-3">
            <div>
              <label htmlFor="task-name" className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                id="task-name"
                type="text"
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter task name"
                disabled={isCreating}
              />
            </div>
            <div>
              <label htmlFor="agent-id" className="block text-sm font-medium text-gray-700 mb-1">
                Agent ID
              </label>
              <input
                id="agent-id"
                type="text"
                value={agentId}
                onChange={(e) => setAgentId(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="e.g., agent-1"
                disabled={isCreating}
              />
            </div>
            <div>
              <label htmlFor="task-desc" className="block text-sm font-medium text-gray-700 mb-1">
                Description (optional)
              </label>
              <textarea
                id="task-desc"
                value={taskDescription}
                onChange={(e) => setTaskDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter description"
                rows={2}
                disabled={isCreating}
              />
            </div>
            <Button type="submit" disabled={isCreating} className="w-full">
              {isCreating ? 'Creating...' : 'Create Task'}
            </Button>
          </div>
        </form>
      )}

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 text-center text-gray-500">Loading tasks...</div>
        ) : filteredTasks.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            No tasks yet. Create one to get started.
          </div>
        ) : (
          <div className="divide-y">
            {filteredTasks.map((task) => (
              <button
                key={task.id}
                onClick={() => selectTask(task.id)}
                className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                  selectedTaskId === task.id ? 'bg-primary-50 border-l-4 border-primary-600' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-medium text-gray-900">{task.name}</h3>
                  <StatusBadge status={task.status} />
                </div>
                <p className="text-sm text-gray-600 mb-1">Agent: {task.agent_id}</p>
                {task.description && (
                  <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                )}
                <p className="text-xs text-gray-500">
                  Created {new Date(task.created_at).toLocaleString()}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
