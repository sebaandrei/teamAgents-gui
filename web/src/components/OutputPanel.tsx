/**
 * OutputPanel Component
 *
 * Displays event logs with filtering in the right panel
 */

import { useMemo } from 'react';
import { useStore } from '@/store';
import { EventType } from '@shared/types/events';
import type { Event } from '@shared/types/events';

const EVENT_TYPE_OPTIONS = [
  { value: '', label: 'All Types' },
  { value: EventType.RUN_CREATED, label: 'Run Created' },
  { value: EventType.RUN_UPDATED, label: 'Run Updated' },
  { value: EventType.TASK_CREATED, label: 'Task Created' },
  { value: EventType.TASK_UPDATED, label: 'Task Updated' },
  { value: EventType.AGENT_OUTPUT, label: 'Agent Output' },
  { value: EventType.AGENT_ERROR, label: 'Agent Error' },
  { value: EventType.SYSTEM_LOG, label: 'System Log' },
];

function EventItem({ event }: { event: Event }) {
  const typeColors: Record<EventType, string> = {
    [EventType.RUN_CREATED]: 'text-blue-600',
    [EventType.RUN_UPDATED]: 'text-blue-600',
    [EventType.TASK_CREATED]: 'text-green-600',
    [EventType.TASK_UPDATED]: 'text-green-600',
    [EventType.AGENT_OUTPUT]: 'text-gray-700',
    [EventType.AGENT_ERROR]: 'text-red-600',
    [EventType.SYSTEM_LOG]: 'text-purple-600',
  };

  const typeColor = typeColors[event.type] || 'text-gray-700';

  return (
    <div className="p-3 border-b hover:bg-gray-50">
      <div className="flex items-start justify-between mb-1">
        <span className={`text-xs font-semibold ${typeColor}`}>{event.type}</span>
        <span className="text-xs text-gray-500">
          {new Date(event.ts).toLocaleTimeString()}
        </span>
      </div>
      {event.agent_id && (
        <p className="text-xs text-gray-600 mb-1">Agent: {event.agent_id}</p>
      )}
      {event.task_id && (
        <p className="text-xs text-gray-600 mb-1">Task: {event.task_id}</p>
      )}
      <div className="text-sm text-gray-800">
        {event.type === EventType.AGENT_OUTPUT && (
          <pre className="whitespace-pre-wrap break-words font-mono text-xs">
            {(event.payload as { message?: string }).message || JSON.stringify(event.payload, null, 2)}
          </pre>
        )}
        {event.type === EventType.AGENT_ERROR && (
          <div className="text-red-700">
            <p className="font-semibold">
              {(event.payload as { error?: string }).error || 'Error occurred'}
            </p>
            {(event.payload as { stack?: string }).stack && (
              <pre className="mt-1 text-xs whitespace-pre-wrap break-words">
                {(event.payload as { stack?: string }).stack}
              </pre>
            )}
          </div>
        )}
        {event.type === EventType.SYSTEM_LOG && (
          <p>{(event.payload as { message?: string }).message || JSON.stringify(event.payload)}</p>
        )}
        {(event.type === EventType.RUN_CREATED ||
          event.type === EventType.RUN_UPDATED ||
          event.type === EventType.TASK_CREATED ||
          event.type === EventType.TASK_UPDATED) && (
          <pre className="whitespace-pre-wrap break-words text-xs">
            {JSON.stringify(event.payload, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
}

export function OutputPanel() {
  const events = useStore((state) => state.events);
  const filters = useStore((state) => state.filters);
  const setFilter = useStore((state) => state.setFilter);
  const clearFilters = useStore((state) => state.clearFilters);
  const selectedRunId = useStore((state) => state.selectedRunId);
  const selectedTaskId = useStore((state) => state.selectedTaskId);

  // Get unique agent IDs for filter dropdown
  const agentIds = useMemo(() => {
    const ids = new Set<string>();
    events.forEach((event) => {
      if (event.agent_id) {
        ids.add(event.agent_id);
      }
    });
    return Array.from(ids).sort();
  }, [events]);

  // Filter events
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      // Filter by selected run
      if (selectedRunId && event.run_id !== selectedRunId) {
        return false;
      }

      // Filter by selected task
      if (selectedTaskId && event.task_id !== selectedTaskId) {
        return false;
      }

      // Filter by agent
      if (filters.agentId && event.agent_id !== filters.agentId) {
        return false;
      }

      // Filter by task (from dropdown)
      if (filters.taskId && event.task_id !== filters.taskId) {
        return false;
      }

      // Filter by event type
      if (filters.eventType && event.type !== filters.eventType) {
        return false;
      }

      return true;
    });
  }, [events, filters, selectedRunId, selectedTaskId]);

  const hasActiveFilters = filters.agentId || filters.taskId || filters.eventType;

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b">
        <h2 className="text-lg font-semibold mb-3">Output</h2>

        <div className="space-y-2">
          <div className="flex gap-2">
            <select
              value={filters.agentId || ''}
              onChange={(e) => setFilter('agentId', e.target.value || null)}
              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Agents</option>
              {agentIds.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>

            <select
              value={filters.eventType || ''}
              onChange={(e) => setFilter('eventType', (e.target.value as EventType) || null)}
              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {EVENT_TYPE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="mt-2 text-xs text-gray-500">
          Showing {filteredEvents.length} of {events.length} events
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredEvents.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            {events.length === 0
              ? 'No events yet. Events will appear here in real-time.'
              : 'No events match the current filters.'}
          </div>
        ) : (
          <div>
            {filteredEvents.map((event) => (
              <EventItem key={event.event_id} event={event} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
