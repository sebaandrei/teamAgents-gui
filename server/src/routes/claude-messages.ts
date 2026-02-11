/**
 * Claude Messages API Routes
 *
 * REST endpoints for querying Claude Code messages
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { listMessagesByTeam, getTeamByName } from '../db/claude-repository';
import {
  ClaudeListMessagesResponse,
  ClaudeApiErrorResponse
} from '../../../shared/types/claude-entities';

const router = Router();

/**
 * GET /api/claude/messages?team=:teamName&from=:fromAgent&to=:toAgent&limit=:limit&offset=:offset
 * List messages for a team with optional filters and pagination
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const teamName = req.query.team as string | undefined;
    const fromAgent = req.query.from as string | undefined;
    const toAgent = req.query.to as string | undefined;
    const limitStr = req.query.limit as string | undefined;
    const offsetStr = req.query.offset as string | undefined;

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

    // Parse pagination parameters
    const limit = limitStr ? parseInt(limitStr, 10) : 100;
    const offset = offsetStr ? parseInt(offsetStr, 10) : 0;

    // Validate pagination
    if (isNaN(limit) || limit < 1 || limit > 1000) {
      const errorResponse: ClaudeApiErrorResponse = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid limit (must be between 1 and 1000)'
        }
      };
      res.status(400).json(errorResponse);
      return;
    }

    if (isNaN(offset) || offset < 0) {
      const errorResponse: ClaudeApiErrorResponse = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid offset (must be >= 0)'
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

    // Get messages with filters and pagination
    // Fetch one extra to check if there are more
    const messages = listMessagesByTeam(teamName, {
      fromAgent,
      toAgent,
      limit: limit + 1,
      offset
    });

    // Check if there are more messages
    const hasMore = messages.length > limit;
    const dataMessages = hasMore ? messages.slice(0, limit) : messages;

    const response: ClaudeListMessagesResponse = {
      success: true,
      data: dataMessages,
      count: dataMessages.length,
      team_name: teamName,
      has_more: hasMore
    };

    res.json(response);
  } catch (error) {
    console.error('[API] Error listing messages:', error);
    const errorResponse: ClaudeApiErrorResponse = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to list messages',
        details: error instanceof Error ? error.message : undefined
      }
    };
    res.status(500).json(errorResponse);
  }
});

export default router;
