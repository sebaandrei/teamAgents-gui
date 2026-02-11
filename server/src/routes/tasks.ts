/**
 * Tasks API Routes
 *
 * Handles CRUD operations for tasks
 */

import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { Task, TaskStatus } from '../../../shared/types/entities';
import { ApiResponse } from '../../../shared/types/api';
import { createTask, getTaskById, listTasks, updateTask, getRunById } from '../db/database';
import { validateBody, validateQuery, validateUuidParam, createTaskSchema, updateTaskSchema, listTasksSchema } from './validation';
import sseManager from '../events/sse-handler';
import { Event, EventType } from '../../../shared/types/events';
import { createEvent } from '../db/database';

const router = Router();

/**
 * POST /api/runs/:runId/tasks
 * Create a new task in a run
 */
router.post('/runs/:runId/tasks', validateUuidParam('runId'), validateBody(createTaskSchema), (req: Request, res: Response): void => {
  try {
    const { runId } = req.params;
    const { name, agent_id, description } = req.body;

    // Verify run exists
    const run = getRunById(runId);
    if (!run) {
      const response: ApiResponse<Task> = {
        success: false,
        error: {
          code: 'RUN_NOT_FOUND',
          message: `Run with id ${runId} not found`
        }
      };
      res.status(404).json(response);
      return;
    }

    const now = new Date().toISOString();
    const task: Task = {
      id: uuidv4(),
      run_id: runId,
      name,
      agent_id,
      description,
      status: TaskStatus.PENDING,
      created_at: now,
      updated_at: now
    };

    createTask(task);

    // Create and broadcast TASK_CREATED event
    const event: Event = {
      event_id: uuidv4(),
      ts: now,
      run_id: runId,
      task_id: task.id,
      agent_id: task.agent_id,
      type: EventType.TASK_CREATED,
      payload: {
        name: task.name,
        agent_id: task.agent_id,
        description: task.description,
        status: task.status
      }
    };

    createEvent(event);
    sseManager.broadcast(event);

    const response: ApiResponse<Task> = {
      success: true,
      data: task
    };

    res.status(201).json(response);
  } catch (error) {
    console.error('[Tasks] Create error:', error);
    const response: ApiResponse<Task> = {
      success: false,
      error: {
        code: 'CREATE_TASK_FAILED',
        message: 'Failed to create task',
        details: { error: String(error) }
      }
    };
    res.status(500).json(response);
  }
});

/**
 * GET /api/runs/:runId/tasks
 * List tasks for a run
 */
router.get('/runs/:runId/tasks', validateUuidParam('runId'), validateQuery(listTasksSchema), (req: Request, res: Response): void => {
  try {
    const { runId } = req.params;
    const { status, agent_id, limit, offset } = req.query as unknown as {
      status?: string;
      agent_id?: string;
      limit?: number;
      offset?: number;
    };

    // Verify run exists
    const run = getRunById(runId);
    if (!run) {
      const response: ApiResponse<Task[]> = {
        success: false,
        error: {
          code: 'RUN_NOT_FOUND',
          message: `Run with id ${runId} not found`
        }
      };
      res.status(404).json(response);
      return;
    }

    const tasks = listTasks({ runId, status, agentId: agent_id, limit, offset });

    const response: ApiResponse<Task[]> = {
      success: true,
      data: tasks
    };

    res.json(response);
  } catch (error) {
    console.error('[Tasks] List error:', error);
    const response: ApiResponse<Task[]> = {
      success: false,
      error: {
        code: 'LIST_TASKS_FAILED',
        message: 'Failed to list tasks',
        details: { error: String(error) }
      }
    };
    res.status(500).json(response);
  }
});

/**
 * GET /api/tasks/:id
 * Get task by ID
 */
router.get('/:id', validateUuidParam('id'), (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const task = getTaskById(id);

    if (!task) {
      const response: ApiResponse<Task> = {
        success: false,
        error: {
          code: 'TASK_NOT_FOUND',
          message: `Task with id ${id} not found`
        }
      };
      res.status(404).json(response);
      return;
    }

    const response: ApiResponse<Task> = {
      success: true,
      data: task
    };

    res.json(response);
  } catch (error) {
    console.error('[Tasks] Get error:', error);
    const response: ApiResponse<Task> = {
      success: false,
      error: {
        code: 'GET_TASK_FAILED',
        message: 'Failed to get task',
        details: { error: String(error) }
      }
    };
    res.status(500).json(response);
  }
});

/**
 * PATCH /api/tasks/:id
 * Update task
 */
router.patch('/:id', validateUuidParam('id'), validateBody(updateTaskSchema), (req: Request, res: Response): void => {
  try {
    const { id } = req.params;
    const { status, metadata } = req.body;

    const task = getTaskById(id);
    if (!task) {
      const response: ApiResponse<Task> = {
        success: false,
        error: {
          code: 'TASK_NOT_FOUND',
          message: `Task with id ${id} not found`
        }
      };
      res.status(404).json(response);
      return;
    }

    const updatedTask = updateTask(id, { status, metadata });

    if (!updatedTask) {
      const response: ApiResponse<Task> = {
        success: false,
        error: {
          code: 'TASK_NOT_FOUND',
          message: `Task with id ${id} not found`
        }
      };
      res.status(404).json(response);
      return;
    }

    // Create and broadcast TASK_UPDATED event
    const event: Event = {
      event_id: uuidv4(),
      ts: new Date().toISOString(),
      run_id: task.run_id,
      task_id: id,
      agent_id: task.agent_id,
      type: EventType.TASK_UPDATED,
      payload: {
        status,
        metadata
      }
    };

    createEvent(event);
    sseManager.broadcast(event);

    const response: ApiResponse<Task> = {
      success: true,
      data: updatedTask
    };

    res.json(response);
  } catch (error) {
    console.error('[Tasks] Update error:', error);
    const response: ApiResponse<Task> = {
      success: false,
      error: {
        code: 'UPDATE_TASK_FAILED',
        message: 'Failed to update task',
        details: { error: String(error) }
      }
    };
    res.status(500).json(response);
  }
});

export default router;
