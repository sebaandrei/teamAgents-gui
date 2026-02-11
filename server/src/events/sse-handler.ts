/**
 * Server-Sent Events (SSE) Handler
 *
 * Manages real-time event streaming to connected clients
 */

import { Request, Response } from 'express';
import { Event } from '../../../shared/types/events';
import { ClaudeEvent } from '../../../shared/types/claude-events';

interface SSEClient {
  id: string;
  response: Response;
  runId?: string;
  teamName?: string;
  lastEventId?: string;
}

class SSEManager {
  private clients: Map<string, SSEClient> = new Map();
  private eventCounter = 0;

  /**
   * Register a new SSE client
   */
  public addClient(req: Request, res: Response): void {
    const clientId = `client-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const runId = req.query.run_id as string | undefined;
    const teamName = req.query.team_name as string | undefined;
    const lastEventId = req.headers['last-event-id'] as string | undefined;

    // Set SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // Disable nginx buffering

    // Store client
    const client: SSEClient = {
      id: clientId,
      response: res,
      runId,
      teamName,
      lastEventId
    };

    this.clients.set(clientId, client);

    const filter = runId ? `run_id: ${runId}` : (teamName ? `team_name: ${teamName}` : 'all');
    console.log(`[SSE] Client ${clientId} connected (${filter})`);

    // Send initial connection message
    this.sendToClient(client, {
      event: 'connected',
      data: JSON.stringify({ clientId, timestamp: new Date().toISOString() })
    });

    // Send heartbeat every 30 seconds to keep connection alive
    const heartbeatInterval = setInterval(() => {
      if (this.clients.has(clientId)) {
        this.sendToClient(client, {
          event: 'heartbeat',
          data: JSON.stringify({ timestamp: new Date().toISOString() })
        });
      } else {
        clearInterval(heartbeatInterval);
      }
    }, 30000);

    // Handle client disconnect
    req.on('close', () => {
      clearInterval(heartbeatInterval);
      this.clients.delete(clientId);
      console.log(`[SSE] Client ${clientId} disconnected`);
    });

    // Handle errors
    res.on('error', (error) => {
      console.error(`[SSE] Error for client ${clientId}:`, error);
      clearInterval(heartbeatInterval);
      this.clients.delete(clientId);
    });
  }

  /**
   * Broadcast event to all relevant clients
   */
  public broadcast(event: Event): void {
    const eventId = `${++this.eventCounter}`;

    for (const client of this.clients.values()) {
      // Filter by run_id if client specified one
      if (client.runId && client.runId !== event.run_id) {
        continue;
      }

      this.sendToClient(client, {
        id: eventId,
        event: 'message',
        data: JSON.stringify(event)
      });
    }

    console.log(`[SSE] Broadcasted event ${event.event_id} to ${this.clients.size} clients`);
  }

  /**
   * Broadcast Claude event to all relevant clients
   */
  public broadcastClaude(event: ClaudeEvent): void {
    const eventId = `${++this.eventCounter}`;

    for (const client of this.clients.values()) {
      // Filter by team_name if client specified one
      if (client.teamName && client.teamName !== event.team_name) {
        continue;
      }

      this.sendToClient(client, {
        id: eventId,
        event: 'claude-event',
        data: JSON.stringify(event)
      });
    }

    console.log(`[SSE] Broadcasted Claude event ${event.event_id} (${event.type}) for team ${event.team_name}`);
  }

  /**
   * Send SSE message to a specific client
   */
  private sendToClient(client: SSEClient, message: { event: string; data: string; id?: string }): void {
    try {
      if (message.id) {
        client.response.write(`id: ${message.id}\n`);
      }
      client.response.write(`event: ${message.event}\n`);
      client.response.write(`data: ${message.data}\n\n`);
    } catch (error) {
      console.error(`[SSE] Failed to send to client ${client.id}:`, error);
      this.clients.delete(client.id);
    }
  }

  /**
   * Get number of connected clients
   */
  public getClientCount(): number {
    return this.clients.size;
  }

  /**
   * Close all connections
   */
  public closeAll(): void {
    for (const client of this.clients.values()) {
      try {
        client.response.end();
      } catch (error) {
        console.error(`[SSE] Error closing client ${client.id}:`, error);
      }
    }
    this.clients.clear();
    console.log('[SSE] All clients disconnected');
  }
}

// Singleton instance
const sseManager = new SSEManager();

export default sseManager;
