/**
 * SSE Hook - Server-Sent Events subscription
 *
 * Handles real-time event streaming with automatic reconnection
 */

import { useEffect, useRef, useCallback } from 'react';
import type { Event } from '@shared/types/events';

interface UseSSEOptions {
  runId?: string;
  onEvent: (event: Event) => void;
  onError?: (error: Error) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
}

const SSE_ENDPOINT = '/events/stream';
const INITIAL_RETRY_DELAY = 1000; // 1 second
const MAX_RETRY_DELAY = 30000; // 30 seconds
const BACKOFF_MULTIPLIER = 2;

export function useSSE(options: UseSSEOptions) {
  const { runId, onEvent, onError, onConnect, onDisconnect } = options;

  const eventSourceRef = useRef<EventSource | null>(null);
  const retryTimeoutRef = useRef<number | null>(null);
  const retryDelayRef = useRef(INITIAL_RETRY_DELAY);
  const isConnectedRef = useRef(false);

  const connect = useCallback(() => {
    // Clear any existing connection
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }

    // Build URL with optional run_id filter
    const url = runId ? `${SSE_ENDPOINT}?run_id=${runId}` : SSE_ENDPOINT;

    try {
      const eventSource = new EventSource(url);
      eventSourceRef.current = eventSource;

      eventSource.onopen = () => {
        isConnectedRef.current = true;
        retryDelayRef.current = INITIAL_RETRY_DELAY; // Reset retry delay on successful connection
        onConnect?.();
      };

      eventSource.onmessage = (e) => {
        try {
          const event: Event = JSON.parse(e.data);
          onEvent(event);
        } catch (error) {
          console.error('Failed to parse SSE event:', error);
          onError?.(error instanceof Error ? error : new Error('Failed to parse event'));
        }
      };

      eventSource.onerror = (e) => {
        isConnectedRef.current = false;
        onDisconnect?.();

        // Close the current connection
        eventSource.close();

        // Schedule reconnection with exponential backoff
        const currentDelay = retryDelayRef.current;
        console.log(`SSE connection error. Retrying in ${currentDelay}ms...`);

        retryTimeoutRef.current = setTimeout(() => {
          retryDelayRef.current = Math.min(
            currentDelay * BACKOFF_MULTIPLIER,
            MAX_RETRY_DELAY
          );
          connect();
        }, currentDelay);

        onError?.(new Error('SSE connection error'));
      };
    } catch (error) {
      console.error('Failed to create EventSource:', error);
      onError?.(error instanceof Error ? error : new Error('Failed to create EventSource'));
    }
  }, [runId, onEvent, onError, onConnect, onDisconnect]);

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
