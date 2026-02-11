/**
 * Runs API Routes
 *
 * Handles CRUD operations for runs
 */

import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Run, RunStatus } from '../../../shared/types/entities';
import { ApiResponse } from '../../../shared/types/api';
import { createRun, getRunById, listRuns, updateRun } from '../db/database';
import { validateBody, validateQuery, validateUuidParam, createRunSchema, updateRunSchema, listRunsSchema } from './validation';
import sseManager from '../events/sse-handler';
import { Event, EventType } from '../../../shared/types/events';
import { createEvent } from '../db/database';

const router = Router();

/**
 * POST /api/runs
 * Create a new run
 */
router.post('/', validateBody(createRunSchema), (req: Request, res: Response): void => {
  try {
    const { name, description } = req.body;

    const now = new Date().toISOString();
    const run: Run = {
      id: uuidv4(),
      name,
      description,
      status: RunStatus.PENDING,
      created_at: now,
      updated_at: now
    };

    createRun(run);

    // Create and broadcast RUN_CREATED event
    const event: Event = {
      event_id: uuidv4(),
      ts: now,
      run_id: run.id,
      task_id: null,
      agent_id: null,
      type: EventType.RUN_CREATED,
      payload: {
        name: run.name,
        description: run.description,
        status: run.status
      }
    };

    createEvent(event);
    sseManager.broadcast(event);

    const response: ApiResponse<Run> = {
      success: true,
      data: run
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('[Runs] Create error:', error);
    const response: ApiResponse<Run> = {
      success: false,
      error: {
        code: 'CREATE_RUN_FAILED',
        message: 'Failed to create run',
        details: { error: String(error) }
      }
    };
    res.status(500).json(response);
  }
});

/**
 * GET /api/runs
 * List all runs
 */
router.get('/', validateQuery(listRunsSchema), (req: Request, res: Response): void => {
  try {
    const { status, limit, offset } = req.query as unknown as {
      status?: string;
      limit?: number;
      offset?: number;
    };

    const runs = listRuns({ status, limit, offset });

    const response: ApiResponse<Run[]> = {
      success: true,
      data: runs
    };

    res.json(response);
  } catch (error) {
    console.error('[Runs] List error:', error);
    const response: ApiResponse<Run[]> = {
      success: false,
      error: {
        code: 'LIST_RUNS_FAILED',
        message: 'Failed to list runs',
        details: { error: String(error) }
      }
    };
    res.status(500).json(response);
  }
});

/**
 * GET /api/runs/:id
 * Get run by ID
 */
router.get('/:id', validateUuidParam('id'), (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const run = getRunById(id);

    if (!run) {
      const response: ApiResponse<Run> = {
        success: false,
        error: {
          code: 'RUN_NOT_FOUND',
          message: `Run with id ${id} not found`
        }
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<Run> = {
      success: true,
      data: run
    };

    res.json(response);
  } catch (error) {
    console.error('[Runs] Get error:', error);
    const response: ApiResponse<Run> = {
      success: false,
      error: {
        code: 'GET_RUN_FAILED',
        message: 'Failed to get run',
        details: { error: String(error) }
      }
    };
    res.status(500).json(response);
  }
});

/**
 * PATCH /api/runs/:id
 * Update run
 */
router.patch('/:id', validateUuidParam('id'), validateBody(updateRunSchema), (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const { status, metadata } = req.body;

    const updatedRun = updateRun(id, { status, metadata });

    if (!updatedRun) {
      const response: ApiResponse<Run> = {
        success: false,
        error: {
          code: 'RUN_NOT_FOUND',
          message: `Run with id ${id} not found`
        }
      };
      res.status(404).json(response);
      return;
    }

    // Create and broadcast RUN_UPDATED event
    const event: Event = {
      event_id: uuidv4(),
      ts: new Date().toISOString(),
      run_id: id,
      task_id: null,
      agent_id: null,
      type: EventType.RUN_UPDATED,
      payload: {
        status,
        metadata
      }
    };

    createEvent(event);
    sseManager.broadcast(event);

    const response: ApiResponse<Run> = {
      success: true,
      data: updatedRun
    };

    res.json(response);
  } catch (error) {
    console.error('[Runs] Update error:', error);
    const response: ApiResponse<Run> = {
      success: false,
      error: {
        code: 'UPDATE_RUN_FAILED',
        message: 'Failed to update run',
        details: { error: String(error) }
      }
    };
    res.status(500).json(response);
  }
});

export default router;
