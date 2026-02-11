/**
 * Request Validation Middleware
 *
 * Validates incoming requests using Zod schemas
 */

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { EventType } from '../../../shared/types/events';
import { RunStatus, TaskStatus } from '../../../shared/types/entities';

/**
 * Generic validation middleware factory
 */
export function validateBody<T extends z.ZodTypeAny>(schema: T) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validated = schema.parse(req.body);
      req.body = validated;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid request body',
            details: error.errors
          }
        });
      } else {
        next(error);
      }
    }
  };
}

/**
 * Validation schemas
 */

export const createRunSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional()
});

export const updateRunSchema = z.object({
  status: z.nativeEnum(RunStatus).optional(),
  metadata: z.record(z.unknown()).optional()
}).refine(data => data.status || data.metadata, {
  message: 'At least one field (status or metadata) must be provided'
});

export const createTaskSchema = z.object({
  name: z.string().min(1).max(255),
  agent_id: z.string().min(1).max(255),
  description: z.string().max(1000).optional()
});

export const updateTaskSchema = z.object({
  status: z.nativeEnum(TaskStatus).optional(),
  metadata: z.record(z.unknown()).optional()
}).refine(data => data.status || data.metadata, {
  message: 'At least one field (status or metadata) must be provided'
});

export const createEventSchema = z.object({
  run_id: z.string().uuid(),
  task_id: z.string().uuid().optional(),
  agent_id: z.string().optional(),
  type: z.nativeEnum(EventType),
  payload: z.record(z.unknown())
});

export const queryEventsSchema = z.object({
  run_id: z.string().uuid().optional(),
  task_id: z.string().uuid().optional(),
  agent_id: z.string().optional(),
  type: z.nativeEnum(EventType).optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  limit: z.coerce.number().int().min(1).max(1000).optional(),
  offset: z.coerce.number().int().min(0).optional()
});

export const listRunsSchema = z.object({
  status: z.nativeEnum(RunStatus).optional(),
  limit: z.coerce.number().int().min(1).max(1000).optional(),
  offset: z.coerce.number().int().min(0).optional()
});

export const listTasksSchema = z.object({
  status: z.nativeEnum(TaskStatus).optional(),
  agent_id: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(1000).optional(),
  offset: z.coerce.number().int().min(0).optional()
});

/**
 * Validate query parameters
 */
export function validateQuery<T extends z.ZodTypeAny>(schema: T) {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const validated = schema.parse(req.query);
      req.query = validated as Record<string, string>;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid query parameters',
            details: error.errors
          }
        });
      } else {
        next(error);
      }
    }
  };
}

/**
 * Validate UUID parameter
 */
export function validateUuidParam(paramName: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const value = req.params[paramName];
    const uuidSchema = z.string().uuid();

    try {
      uuidSchema.parse(value);
      next();
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: `Invalid ${paramName}: must be a valid UUID`,
          details: { [paramName]: value }
        }
      });
    }
  };
}
