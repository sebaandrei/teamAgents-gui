/**
 * Team Config Parser
 *
 * Parses Claude Code team config.json files with Zod validation
 */

import { z } from 'zod';
import { readFileSync } from 'fs';

/**
 * Zod schemas for team config validation
 */

const TeamMemberSchema = z.object({
  agentId: z.string(),
  name: z.string(),
  agentType: z.string(),
  model: z.string().optional(),
  prompt: z.string().optional(),
  color: z.string().optional(),
  planModeRequired: z.boolean().optional(),
  joinedAt: z.number(),
  tmuxPaneId: z.string().optional(),
  cwd: z.string().optional(),
  subscriptions: z.array(z.unknown()).optional(),
  backendType: z.string().optional()
});

const TeamConfigSchema = z.object({
  name: z.string(),
  description: z.string().optional(),
  createdAt: z.number(),
  leadAgentId: z.string().optional(),
  leadSessionId: z.string().optional(),
  members: z.array(TeamMemberSchema)
});

export type TeamConfig = z.infer<typeof TeamConfigSchema>;
export type TeamMember = z.infer<typeof TeamMemberSchema>;

/**
 * Parse result type
 */
export interface TeamParseResult {
  success: boolean;
  data?: TeamConfig;
  error?: string;
  teamName?: string;
}

/**
 * Parse team config from file path
 */
export function parseTeamConfigFile(filePath: string): TeamParseResult {
  try {
    const content = readFileSync(filePath, 'utf-8');
    return parseTeamConfigString(content, filePath);
  } catch (error) {
    return {
      success: false,
      error: `Failed to read file: ${error instanceof Error ? error.message : String(error)}`
    };
  }
}

/**
 * Parse team config from string content
 */
export function parseTeamConfigString(content: string, filePath?: string): TeamParseResult {
  try {
    // Parse JSON
    const json = JSON.parse(content);

    // Validate with Zod
    const result = TeamConfigSchema.safeParse(json);

    if (!result.success) {
      return {
        success: false,
        error: `Validation failed: ${result.error.message}`,
        teamName: json.name
      };
    }

    return {
      success: true,
      data: result.data,
      teamName: result.data.name
    };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return {
        success: false,
        error: `Invalid JSON: ${error.message}`
      };
    }

    return {
      success: false,
      error: `Parse error: ${error instanceof Error ? error.message : String(error)}`
    };
  }
}

/**
 * Extract team name from file path
 * Example: ~/.claude/teams/my-team/config.json -> my-team
 */
export function extractTeamNameFromPath(filePath: string): string | null {
  const match = filePath.match(/teams[/\\]([^/\\]+)[/\\]config\.json/);
  return match ? match[1] : null;
}

/**
 * Check if a file path is a team config file
 */
export function isTeamConfigFile(filePath: string): boolean {
  return filePath.endsWith('config.json') && filePath.includes('/teams/');
}
