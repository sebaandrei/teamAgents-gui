/**
 * RunList Component
 *
 * Displays list of runs in the left panel
 */

import { useState } from 'react';
import { useStore } from '@/store';
import { api } from '@/services/api';
import { Button } from './Button';
import { StatusBadge } from './StatusBadge';
import toast from 'react-hot-toast';

export function RunList() {
  const runs = useStore((state) => state.runs);
  const selectedRunId = useStore((state) => state.selectedRunId);
  const selectRun = useStore((state) => state.selectRun);
  const addRun = useStore((state) => state.addRun);

  const [isCreating, setIsCreating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [runName, setRunName] = useState('');
  const [runDescription, setRunDescription] = useState('');

  const handleCreateRun = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!runName.trim()) {
      toast.error('Run name is required');
      return;
    }

    setIsCreating(true);

    try {
      const newRun = await api.runs.create({
        name: runName.trim(),
        description: runDescription.trim() || undefined,
      });

      addRun(newRun);
      selectRun(newRun.id);
      toast.success('Run created successfully');

      // Reset form
      setRunName('');
      setRunDescription('');
      setShowForm(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create run');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-semibold">Runs</h2>
        <Button size="sm" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'New Run'}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreateRun} className="p-4 border-b bg-gray-50">
          <div className="space-y-3">
            <div>
              <label htmlFor="run-name" className="block text-sm font-medium text-gray-700 mb-1">
                Name
              </label>
              <input
                id="run-name"
                type="text"
                value={runName}
                onChange={(e) => setRunName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter run name"
                disabled={isCreating}
              />
            </div>
            <div>
              <label htmlFor="run-desc" className="block text-sm font-medium text-gray-700 mb-1">
                Description (optional)
              </label>
              <textarea
                id="run-desc"
                value={runDescription}
                onChange={(e) => setRunDescription(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="Enter description"
                rows={2}
                disabled={isCreating}
              />
            </div>
            <Button type="submit" disabled={isCreating} className="w-full">
              {isCreating ? 'Creating...' : 'Create Run'}
            </Button>
          </div>
        </form>
      )}

      <div className="flex-1 overflow-y-auto">
        {runs.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            No runs yet. Create one to get started.
          </div>
        ) : (
          <div className="divide-y">
            {runs.map((run) => (
              <button
                key={run.id}
                onClick={() => selectRun(run.id)}
                className={`w-full p-4 text-left hover:bg-gray-50 transition-colors ${
                  selectedRunId === run.id ? 'bg-primary-50 border-l-4 border-primary-600' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-medium text-gray-900">{run.name}</h3>
                  <StatusBadge status={run.status} />
                </div>
                {run.description && (
                  <p className="text-sm text-gray-600 mb-2">{run.description}</p>
                )}
                <p className="text-xs text-gray-500">
                  Created {new Date(run.created_at).toLocaleString()}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
