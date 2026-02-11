/**
 * Events API Routes
 *
 * Handles event queries and creation (for testing)
 */

import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Event, EventType } from '../../../shared/types/events';
import { ApiResponse } from '../../../shared/types/api';
import { createEvent, queryEvents } from '../db/database';
import { validateBody, validateQuery, createEventSchema, queryEventsSchema } from './validation';
import sseManager from '../events/sse-handler';

const router = Router();

/**
 * GET /api/events
 * Query events with filters
 */
router.get('/', validateQuery(queryEventsSchema), (req: Request, res: Response): void => {
  try {
    const { run_id, task_id, agent_id, type, from, to, limit, offset } = req.query as unknown as {
      run_id?: string;
      task_id?: string;
      agent_id?: string;
      type?: EventType;
      from?: string;
      to?: string;
      limit?: number;
      offset?: number;
    };

    const events = queryEvents({
      runId: run_id,
      taskId: task_id,
      agentId: agent_id,
      type,
      from,
      to,
      limit,
      offset
    });

    const response: ApiResponse<Event[]> = {
      success: true,
      data: events
    };

    res.json(response);
  } catch (error) {
    console.error('[Events] Query error:', error);
    const response: ApiResponse<Event[]> = {
      success: false,
      error: {
        code: 'QUERY_EVENTS_FAILED',
        message: 'Failed to query events',
        details: { error: String(error) }
      }
    };
    res.status(500).json(response);
  }
});

/**
 * POST /api/events
 * Create event (for testing/simulation)
 */
router.post('/', validateBody(createEventSchema), (req: Request, res: Response): void => {
  try {
    const { run_id, task_id, agent_id, type, payload } = req.body;

    const event: Event = {
      event_id: uuidv4(),
      ts: new Date().toISOString(),
      run_id,
      task_id: task_id || null,
      agent_id: agent_id || null,
      type,
      payload
    };

    createEvent(event);
    sseManager.broadcast(event);

    const response: ApiResponse<Event> = {
      success: true,
      data: event
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('[Events] Create error:', error);
    const response: ApiResponse<Event> = {
      success: false,
      error: {
        code: 'CREATE_EVENT_FAILED',
        message: 'Failed to create event',
        details: { error: String(error) }
      }
    };
    res.status(500).json(response);
  }
});

/**
 * GET /events/stream
 * SSE stream endpoint
 */
router.get('/stream', (req: Request, res: Response): void => {
  sseManager.addClient(req, res);
});

export default router;
