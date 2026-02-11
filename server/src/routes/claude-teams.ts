/**
 * Claude Teams API Routes
 *
 * REST endpoints for querying Claude Code teams
 */

import { Router, Request, Response } from 'express';
import { z } from 'zod';
import {
  listTeams,
  getTeamByName,
  listMembersByTeam
} from '../db/claude-repository';
import {
  ClaudeListTeamsResponse,
  ClaudeGetTeamResponse,
  ClaudeApiErrorResponse
} from '../../../shared/types/claude-entities';

const router = Router();

/**
 * GET /api/claude/teams
 * List all Claude Code teams
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const teams = listTeams();

    // Add member count to each team
    const teamsWithCounts = teams.map(team => {
      const members = listMembersByTeam(team.team_name);
      return {
        ...team,
        member_count: members.length
      };
    });

    const response: ClaudeListTeamsResponse = {
      success: true,
      data: teamsWithCounts,
      count: teamsWithCounts.length
    };

    res.json(response);
  } catch (error) {
    console.error('[API] Error listing teams:', error);
    const errorResponse: ClaudeApiErrorResponse = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to list teams',
        details: error instanceof Error ? error.message : undefined
      }
    };
    res.status(500).json(errorResponse);
  }
});

/**
 * GET /api/claude/teams/:teamName
 * Get team details with members
 */
router.get('/:teamName', async (req: Request, res: Response): Promise<void> => {
  try {
    const { teamName } = req.params;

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

    // Get team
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

    // Get members
    const members = listMembersByTeam(teamName);

    const response: ClaudeGetTeamResponse = {
      success: true,
      data: {
        ...team,
        member_count: members.length,
        members
      }
    };

    res.json(response);
  } catch (error) {
    console.error('[API] Error getting team:', error);
    const errorResponse: ClaudeApiErrorResponse = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to get team details',
        details: error instanceof Error ? error.message : undefined
      }
    };
    res.status(500).json(errorResponse);
  }
});

export default router;
