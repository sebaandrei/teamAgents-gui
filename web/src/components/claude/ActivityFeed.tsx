/**
 * Activity Feed Component
 *
 * Chronological stream of Claude Code events
 */

import React, { useEffect, useRef, useState } from 'react';
import { ActivityItem } from './ActivityItem';
import type { ClaudeEvent, ClaudeEventType } from '@shared/types/claude-events';

interface ActivityFeedProps {
  events: ClaudeEvent[];
  autoScroll?: boolean;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  events,
  autoScroll = true,
}) => {
  const [filterType, setFilterType] = useState<ClaudeEventType | 'ALL'>('ALL');
  const [isAutoScroll, setIsAutoScroll] = useState(autoScroll);
  const containerRef = useRef<HTMLDivElement>(null);
  const prevEventsLengthRef = useRef(events.length);

  // Auto-scroll to bottom when new events arrive
  useEffect(() => {
    if (
      isAutoScroll &&
      containerRef.current &&
      events.length > prevEventsLengthRef.current
    ) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
    prevEventsLengthRef.current = events.length;
  }, [events, isAutoScroll]);

  // Filter events
  const filteredEvents =
    filterType === 'ALL'
      ? events
      : events.filter((e) => e.type === filterType);

  // Get unique event types for filter
  const eventTypes = Array.from(new Set(events.map((e) => e.type)));

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
      <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200 dark:border-gray-800">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Activity Feed
          </h2>
          <label className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
            <input
              type="checkbox"
              checked={isAutoScroll}
              onChange={(e) => setIsAutoScroll(e.target.checked)}
              className="rounded"
            />
            Auto-scroll
          </label>
        </div>

        {eventTypes.length > 1 && (
          <div className="flex items-center gap-2 overflow-x-auto">
            <button
              onClick={() => setFilterType('ALL')}
              className={`px-2 py-1 text-xs rounded transition-colors flex-shrink-0 ${
                filterType === 'ALL'
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100 font-medium'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
            >
              All ({events.length})
            </button>
            {eventTypes.map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-2 py-1 text-xs rounded transition-colors flex-shrink-0 ${
                  filterType === type
                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-900 dark:text-blue-100 font-medium'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                }`}
              >
                {type.replace('CLAUDE_', '').replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto p-3 space-y-2"
      >
        {filteredEvents.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center px-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No activity yet
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                Events will appear here in real-time
              </p>
            </div>
          </div>
        ) : (
          filteredEvents.map((event) => (
            <ActivityItem key={event.event_id} event={event} />
          ))
        )}
      </div>

      {filteredEvents.length > 0 && (
        <div className="flex-shrink-0 px-4 py-2 border-t border-gray-200 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400 text-center">
          {filteredEvents.length === events.length
            ? `${events.length} ${events.length === 1 ? 'event' : 'events'}`
            : `${filteredEvents.length} of ${events.length} events`}
        </div>
      )}
    </div>
  );
};
