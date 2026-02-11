/**
 * Message Viewer Component
 *
 * Bottom-right panel for viewing agent conversations
 */

import React, { useEffect, useRef, useState } from 'react';
import { MessageThread } from './MessageThread';
import { useClaudeStore } from '../../store/claude-store';

export const MessageViewer: React.FC = () => {
  const messages = useClaudeStore((state) => state.messages);
  const messagesLoading = useClaudeStore((state) => state.messagesLoading);
  const hasMoreMessages = useClaudeStore((state) => state.hasMoreMessages);
  const activeTeam = useClaudeStore((state) => state.activeTeam);
  const loadMoreMessages = useClaudeStore((state) => state.loadMoreMessages);

  const [filterFrom, setFilterFrom] = useState<string>('');
  const [filterTo, setFilterTo] = useState<string>('');
  const containerRef = useRef<HTMLDivElement>(null);

  // Get unique agents for filters
  const agents = Array.from(
    new Set([
      ...messages.map((m) => m.from_agent),
      ...messages.filter((m) => m.to_agent).map((m) => m.to_agent!),
    ])
  ).sort();

  // Filter messages
  const filteredMessages = messages.filter((msg) => {
    if (filterFrom && msg.from_agent !== filterFrom) return false;
    if (filterTo && msg.to_agent !== filterTo) return false;
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900">
      <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200 dark:border-gray-800">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
          Messages
        </h2>

        {agents.length > 0 && (
          <div className="flex gap-2">
            <select
              value={filterFrom}
              onChange={(e) => setFilterFrom(e.target.value)}
              className="text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            >
              <option value="">From: All</option>
              {agents.map((agent) => (
                <option key={agent} value={agent}>
                  From: {agent}
                </option>
              ))}
            </select>

            <select
              value={filterTo}
              onChange={(e) => setFilterTo(e.target.value)}
              className="text-xs px-2 py-1 rounded border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            >
              <option value="">To: All</option>
              {agents.map((agent) => (
                <option key={agent} value={agent}>
                  To: {agent}
                </option>
              ))}
            </select>

            {(filterFrom || filterTo) && (
              <button
                onClick={() => {
                  setFilterFrom('');
                  setFilterTo('');
                }}
                className="text-xs px-2 py-1 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                Clear
              </button>
            )}
          </div>
        )}
      </div>

      {!activeTeam ? (
        <div className="flex-1 flex items-center justify-center text-center px-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Select a team to view messages
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              Choose a team from the left panel
            </p>
          </div>
        </div>
      ) : (
        <>
          <div
            ref={containerRef}
            className="flex-1 overflow-y-auto p-3 space-y-3"
          >
            {messagesLoading.isLoading && messages.length === 0 && (
              <div className="flex items-center justify-center h-32 text-sm text-gray-500 dark:text-gray-400">
                Loading messages...
              </div>
            )}

            {messagesLoading.error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-sm text-red-800 dark:text-red-200">
                  {messagesLoading.error}
                </p>
              </div>
            )}

            {!messagesLoading.isLoading &&
              !messagesLoading.error &&
              filteredMessages.length === 0 && (
                <div className="flex items-center justify-center h-full text-center px-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      No messages yet
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                      Messages will appear here in real-time
                    </p>
                  </div>
                </div>
              )}

            {filteredMessages.map((message) => (
              <MessageThread key={message.message_id} message={message} />
            ))}

            {hasMoreMessages && !messagesLoading.isLoading && (
              <button
                onClick={loadMoreMessages}
                className="w-full py-2 text-sm text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors"
              >
                Load more messages...
              </button>
            )}
          </div>

          {filteredMessages.length > 0 && (
            <div className="flex-shrink-0 px-4 py-2 border-t border-gray-200 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400 text-center">
              {filteredMessages.length === messages.length
                ? `${messages.length} ${messages.length === 1 ? 'message' : 'messages'}`
                : `${filteredMessages.length} of ${messages.length} messages`}
            </div>
          )}
        </>
      )}
    </div>
  );
};
