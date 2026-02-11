/**
 * Message Thread Component
 *
 * Displays a single message in thread format
 */

import React from 'react';
import { CodeBlock } from './CodeBlock';
import type { ClaudeMessage } from '@shared/types/claude-entities';

interface MessageThreadProps {
  message: ClaudeMessage;
}

const formatTimestamp = (ts: string): string => {
  const date = new Date(ts);
  return date.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

const parseContent = (content: string) => {
  const parts: Array<{ type: 'text' | 'code'; content: string; language?: string }> = [];
  const codeBlockPattern = /```(\w+)?\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;

  while ((match = codeBlockPattern.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({
        type: 'text',
        content: content.slice(lastIndex, match.index),
      });
    }

    parts.push({
      type: 'code',
      content: match[2],
      language: match[1],
    });

    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    parts.push({
      type: 'text',
      content: content.slice(lastIndex),
    });
  }

  return parts;
};

export const MessageThread: React.FC<MessageThreadProps> = ({ message }) => {
  const timestamp = formatTimestamp(message.timestamp);
  const contentParts = parseContent(message.content);

  const messageTypeColor =
    message.message_type === 'broadcast'
      ? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
      : message.message_type === 'shutdown_request'
      ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
      : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800';

  return (
    <div className={`border-l-4 p-3 rounded ${messageTypeColor}`}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            {message.from_agent}
          </span>
          {message.to_agent && (
            <>
              <span className="text-gray-400 dark:text-gray-600">→</span>
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {message.to_agent}
              </span>
            </>
          )}
        </div>
        <span className="text-xs font-mono text-gray-500 dark:text-gray-400 flex-shrink-0">
          {timestamp}
        </span>
      </div>

      {message.summary && (
        <div className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1 italic">
          {message.summary}
        </div>
      )}

      <div className="text-sm text-gray-900 dark:text-gray-100">
        {contentParts.length === 0 ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          contentParts.map((part, index) =>
            part.type === 'code' ? (
              <CodeBlock
                key={index}
                code={part.content}
                language={part.language}
              />
            ) : (
              <p key={index} className="whitespace-pre-wrap">
                {part.content}
              </p>
            )
          )
        )}
      </div>

      {message.message_type !== 'message' && (
        <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Type: {message.message_type}
        </div>
      )}
    </div>
  );
};
