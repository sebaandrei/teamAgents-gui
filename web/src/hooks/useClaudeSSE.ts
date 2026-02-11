/**
 * Claude SSE Hook - Server-Sent Events for Claude Code
 *
 * Handles real-time Claude event streaming with automatic store updates
 */

import { useEffect, useRef, useCallback } from 'react';
import { useClaudeStore } from '../store/claude-store';
import type { ClaudeEvent, ClaudeEventType } from '@shared/types/claude-events';
import type {
  ClaudeTeam,
  ClaudeTask,
  ClaudeMessage,
} from '@shared/types/claude-entities';

interface UseClaudeSSEOptions {
  teamName?: string;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Error) => void;
}

const CLAUDE_SSE_ENDPOINT = '/events/stream';
const INITIAL_RETRY_DELAY = 1000; // 1 second
const MAX_RETRY_DELAY = 30000; // 30 seconds
const BACKOFF_MULTIPLIER = 2;

export function useClaudeSSE(options: UseClaudeSSEOptions = {}) {
  const { teamName, onConnect, onDisconnect, onError } = options;

  const eventSourceRef = useRef<EventSource | null>(null);
  const retryTimeoutRef = useRef<number | null>(null);
  const retryDelayRef = useRef(INITIAL_RETRY_DELAY);
  const isConnectedRef = useRef(false);

  // Store actions
  const addTeam = useClaudeStore((state) => state.addTeam);
  const updateTeam = useClaudeStore((state) => state.updateTeam);
  const addTask = useClaudeStore((state) => state.addTask);
  const updateTask = useClaudeStore((state) => state.updateTask);
  const addMessage = useClaudeStore((state) => state.addMessage);
  const addEvent = useClaudeStore((state) => state.addEvent);
  const fetchTeamDetails = useClaudeStore((state) => state.fetchTeamDetails);
  const activeTeam = useClaudeStore((state) => state.activeTeam);

  const handleEvent = useCallback(
    (event: ClaudeEvent) => {
      // Filter events by team if teamName is provided
      if (teamName && event.team_name !== teamName) {
        return;
      }

      // Store the event for activity feed
      addEvent(event);

      switch (event.type) {
        case 'CLAUDE_TEAM_CREATED': {
          const team: ClaudeTeam = {
            team_name: event.payload.team_name,
            description: event.payload.description,
            created_at: event.payload.created_at,
            member_count: event.payload.member_count,
          };
          addTeam(team);
          break;
        }

        case 'CLAUDE_TEAM_UPDATED': {
          updateTeam(event.payload.team_name, {
            description: event.payload.description,
            member_count: event.payload.member_count,
          });
          break;
        }

        case 'CLAUDE_MEMBER_JOINED':
        case 'CLAUDE_MEMBER_LEFT':
        case 'CLAUDE_MEMBER_UPDATED': {
          // Refresh team details to get updated member list
          if (activeTeam === event.team_name) {
            fetchTeamDetails(event.team_name);
          }
          break;
        }

        case 'CLAUDE_TASK_CREATED': {
          const task: ClaudeTask = {
            task_id: event.payload.task_id,
            subject: event.payload.subject,
            description: event.payload.description,
            status: event.payload.status as ClaudeTask['status'],
            owner: event.payload.owner,
            created_at: event.payload.created_at,
            updated_at: event.payload.created_at,
          };
          addTask(task);
          break;
        }

        case 'CLAUDE_TASK_UPDATED': {
          updateTask(event.payload.task_id, {
            subject: event.payload.subject,
            status: event.payload.status as ClaudeTask['status'],
            owner: event.payload.owner,
            blocks: event.payload.blocks,
            blocked_by: event.payload.blocked_by,
            updated_at: event.payload.updated_at,
          });
          break;
        }

        case 'CLAUDE_TASK_DELETED': {
          // Update task to deleted status
          updateTask(event.payload.task_id, {
            status: 'deleted',
          });
          break;
        }

        case 'CLAUDE_MESSAGE_SENT': {
          const message: ClaudeMessage = {
            message_id: event.payload.message_id,
            from_agent: event.payload.from_agent,
            to_agent: event.payload.to_agent,
            message_type: event.payload.message_type,
            summary: event.payload.summary,
            content: event.payload.content,
            timestamp: event.payload.timestamp,
          };
          addMessage(message);
          break;
        }

        case 'CLAUDE_TEAM_DELETED': {
          // Note: We could add a delete method to the store if needed
          console.log(`Team deleted: ${event.payload.team_name}`);
          break;
        }

        default: {
          console.warn('Unknown Claude event type:', (event as ClaudeEvent).type);
        }
      }
    },
    [
      teamName,
      addTeam,
      updateTeam,
      addTask,
      updateTask,
      addMessage,
      addEvent,
      fetchTeamDetails,
      activeTeam,
    ]
  );

  const connect = useCallback(() => {
    // Clear any existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    // Build URL with optional team filter
    const url = teamName
      ? `${CLAUDE_SSE_ENDPOINT}?team_name=${encodeURIComponent(teamName)}`
      : CLAUDE_SSE_ENDPOINT;

    try {
      const eventSource = new EventSource(url);
      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        isConnectedRef.current = true;
        retryDelayRef.current = INITIAL_RETRY_DELAY; // Reset retry delay
        onConnect?.();
      };

      // Listen for 'claude-event' type (not default 'message')
      eventSource.addEventListener('claude-event', (e: MessageEvent) => {
        try {
          const event: ClaudeEvent = JSON.parse(e.data);
          handleEvent(event);
        } catch (error) {
          console.error('Failed to parse Claude SSE event:', error);
          onError?.(
            error instanceof Error ? error : new Error('Failed to parse event')
          );
        }
      });

      eventSource.onerror = () => {
        isConnectedRef.current = false;
        onDisconnect?.();

        // Close the current connection
        eventSource.close();

        // Schedule reconnection with exponential backoff
        const currentDelay = retryDelayRef.current;
        console.log(
          `Claude SSE connection error. Retrying in ${currentDelay}ms...`
        );

        retryTimeoutRef.current = window.setTimeout(() => {
          retryDelayRef.current = Math.min(
            currentDelay * BACKOFF_MULTIPLIER,
            MAX_RETRY_DELAY
          );
          connect();
        }, currentDelay);

        onError?.(new Error('Claude SSE connection error'));
      };
    } catch (error) {
      console.error('Failed to create Claude EventSource:', error);
      onError?.(
        error instanceof Error ? error : new Error('Failed to create EventSource')
      );
    }
  }, [teamName, handleEvent, onConnect, onDisconnect, onError]);

  const disconnect = useCallback(() => {
    // Clear retry timeout
    if (retryTimeoutRef.current) {
      clearTimeout(retryTimeoutRef.current);
      retryTimeoutRef.current = null;
    }

    // Close EventSource
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }

    isConnectedRef.current = false;
  }, []);

  // Connect on mount, disconnect on unmount
  useEffect(() => {
    connect();

    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return {
    isConnected: isConnectedRef.current,
    reconnect: connect,
    disconnect,
  };
}
