/**
 * Task File Parser
 *
 * Parses Claude Code task JSON files with Zod validation
 */

import { z } from 'zod';
import { readFileSync } from 'fs';

/**
 * Zod schema for task validation
 */

const TaskSchema = z.object({
  id: z.string(),
  subject: z.string(),
  description: z.string().optional(),
  activeForm: z.string().optional(),
  owner: z.string().optional(),
  status: z.enum(['pending', 'in_progress', 'completed', 'deleted']),
  blocks: z.array(z.string()).optional(),
  blockedBy: z.array(z.string()).optional(),
  metadata: z.record(z.unknown()).optional()
});

export type ClaudeTask = z.infer<typeof TaskSchema>;

/**
 * Parse result type
 */
export interface TaskParseResult {
  success: boolean;
  data?: ClaudeTask;
  error?: string;
  taskId?: string;
}

/**
 * Parse task from file path
 */
export function parseTaskFile(filePath: string): TaskParseResult {
  try {
    const content = readFileSync(filePath, 'utf-8');
    return parseTaskString(content, filePath);
  } catch (error) {
    return {
      success: false,
      error: `Failed to read file: ${error instanceof Error ? error.message : String(error)}`
    };
  }
}

/**
 * Parse task from string content
 */
export function parseTaskString(content: string, filePath?: string): TaskParseResult {
  try {
    // Parse JSON
    const json = JSON.parse(content);

    // Validate with Zod
    const result = TaskSchema.safeParse(json);

    if (!result.success) {
      return {
        success: false,
        error: `Validation failed: ${result.error.message}`,
        taskId: json.id
      };
    }

    return {
      success: true,
      data: result.data,
      taskId: result.data.id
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
 * Extract team name from task file path
 * Example: ~/.claude/tasks/my-team/1.json -> my-team
 */
export function extractTeamNameFromTaskPath(filePath: string): string | null {
  const match = filePath.match(/tasks[/\\]([^/\\]+)[/\\][\d]+\.json/);
  return match ? match[1] : null;
}

/**
 * Extract task ID from file path
 * Example: ~/.claude/tasks/my-team/123.json -> 123
 */
export function extractTaskIdFromPath(filePath: string): string | null {
  const match = filePath.match(/tasks[/\\][^/\\]+[/\\]([\d]+)\.json/);
  return match ? match[1] : null;
}

/**
 * Check if a file path is a task file
 */
export function isTaskFile(filePath: string): boolean {
  return /tasks[/\\][^/\\]+[/\\]\d+\.json$/.test(filePath);
}
