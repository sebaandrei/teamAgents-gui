/**
 * Claude Tasks API Routes
 *
 * REST endpoints for querying Claude Code tasks
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { listTasksByTeam, getTeamByName } from '../db/claude-repository';
import {
  ClaudeListTasksResponse,
  ClaudeApiErrorResponse
} from '../../../shared/types/claude-entities';

const router = Router();

/**
 * GET /api/claude/tasks?team=:teamName&status=:status&owner=:owner
 * List tasks for a team with optional filters
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const teamName = req.query.team as string | undefined;
    const status = req.query.status as string | undefined;
    const owner = req.query.owner as string | undefined;

    // Validate required team parameter
    if (!teamName) {
      const errorResponse: ClaudeApiErrorResponse = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Missing required query parameter: team'
        }
      };
      res.status(400).json(errorResponse);
      return;
    }

    // Validate team name
    const teamNameSchema = z.string().min(1);
    const validationResult = teamNameSchema.safeParse(teamName);

    if (!validationResult.success) {
      const errorResponse: ClaudeApiErrorResponse = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid team name',
          details: validationResult.error
        }
      };
      res.status(400).json(errorResponse);
      return;
    }

    // Check if team exists
    const team = getTeamByName(teamName);
    if (!team) {
      const errorResponse: ClaudeApiErrorResponse = {
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: `Team '${teamName}' not found`
        }
      };
      res.status(404).json(errorResponse);
      return;
    }

    // Get tasks with optional filters
    const tasks = listTasksByTeam(teamName, {
      status,
      owner
    });

    const response: ClaudeListTasksResponse = {
      success: true,
      data: tasks,
      count: tasks.length,
      team_name: teamName
    };

    res.json(response);
  } catch (error) {
    console.error('[API] Error listing tasks:', error);
    const errorResponse: ClaudeApiErrorResponse = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to list tasks',
        details: error instanceof Error ? error.message : undefined
      }
    };
    res.status(500).json(errorResponse);
  }
});

export default router;
