/**
 * Message Inbox Parser
 *
 * Parses Claude Code inbox message files with Zod validation
 */

import { z } from 'zod';
import { readFileSync } from 'fs';

/**
 * Zod schema for message validation
 */

const MessageSchema = z.object({
  from: z.string(),
  text: z.string(),
  summary: z.string().optional(),
  timestamp: z.string(),
  color: z.string().optional(),
  read: z.boolean().optional()
});

const InboxSchema = z.array(MessageSchema);

export type ClaudeMessage = z.infer<typeof MessageSchema>;
export type ClaudeInbox = z.infer<typeof InboxSchema>;

/**
 * Parse result type
 */
export interface MessageParseResult {
  success: boolean;
  data?: ClaudeInbox;
  error?: string;
  messageCount?: number;
}

/**
 * Parse inbox from file path
 */
export function parseInboxFile(filePath: string): MessageParseResult {
  try {
    const content = readFileSync(filePath, 'utf-8');
    return parseInboxString(content, filePath);
  } catch (error) {
    return {
      success: false,
      error: `Failed to read file: ${error instanceof Error ? error.message : String(error)}`
    };
  }
}

/**
 * Parse inbox from string content
 */
export function parseInboxString(content: string, filePath?: string): MessageParseResult {
  try {
    // Parse JSON
    const json = JSON.parse(content);

    // Validate with Zod
    const result = InboxSchema.safeParse(json);

    if (!result.success) {
      return {
        success: false,
        error: `Validation failed: ${result.error.message}`,
        messageCount: Array.isArray(json) ? json.length : 0
      };
    }

    return {
      success: true,
      data: result.data,
      messageCount: result.data.length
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
 * Extract team name and agent ID from inbox file path
 * Example: ~/.claude/teams/my-team/inboxes/agent-1.json -> { teamName: 'my-team', agentId: 'agent-1' }
 */
export function extractInboxInfoFromPath(filePath: string): { teamName: string; agentId: string } | null {
  const match = filePath.match(/teams[/\\]([^/\\]+)[/\\]inboxes[/\\]([^/\\]+)\.json/);
  if (!match) {
    return null;
  }

  return {
    teamName: match[1],
    agentId: match[2]
  };
}

/**
 * Check if a file path is an inbox file
 */
export function isInboxFile(filePath: string): boolean {
  return /teams[/\\][^/\\]+[/\\]inboxes[/\\][^/\\]+\.json$/.test(filePath);
}

/**
 * Generate a unique message ID from message content and timestamp
 */
export function generateMessageId(message: ClaudeMessage): string {
  // Use timestamp + first 8 chars of text hash as ID
  const textHash = message.text.substring(0, 8).replace(/\s/g, '');
  return `${message.timestamp}-${textHash}`;
}
