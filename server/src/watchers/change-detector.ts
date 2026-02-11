/**
 * Change Detector
 *
 * Detects and categorizes file changes from the file watcher
 */

import { FileChangeEvent, FileChangeType } from './types';
import {
  isTeamConfigFile,
  parseTeamConfigFile,
  extractTeamNameFromPath,
  TeamConfig
} from './team-parser';
import {
  isTaskFile,
  parseTaskFile,
  extractTeamNameFromTaskPath,
  extractTaskIdFromPath,
  ClaudeTask
} from './task-parser';
import {
  isInboxFile,
  parseInboxFile,
  extractInboxInfoFromPath,
  ClaudeInbox,
  generateMessageId
} from './message-parser';

/**
 * Change types
 */
export enum ChangeType {
  TEAM_CREATED = 'TEAM_CREATED',
  TEAM_UPDATED = 'TEAM_UPDATED',
  TEAM_DELETED = 'TEAM_DELETED',
  TASK_CREATED = 'TASK_CREATED',
  TASK_UPDATED = 'TASK_UPDATED',
  TASK_DELETED = 'TASK_DELETED',
  MESSAGES_UPDATED = 'MESSAGES_UPDATED',
  UNKNOWN = 'UNKNOWN'
}

/**
 * Detected change payload types
 */

export interface TeamChange {
  type: ChangeType.TEAM_CREATED | ChangeType.TEAM_UPDATED | ChangeType.TEAM_DELETED;
  teamName: string;
  config?: TeamConfig;
}

export interface TaskChange {
  type: ChangeType.TASK_CREATED | ChangeType.TASK_UPDATED | ChangeType.TASK_DELETED;
  teamName: string;
  taskId: string;
  task?: ClaudeTask;
}

export interface MessagesChange {
  type: ChangeType.MESSAGES_UPDATED;
  teamName: string;
  agentId: string;
  messages: ClaudeInbox;
}

export interface UnknownChange {
  type: ChangeType.UNKNOWN;
  filePath: string;
}

export type DetectedChange = TeamChange | TaskChange | MessagesChange | UnknownChange;

/**
 * Detect what changed from a file event
 */
export function detectChange(event: FileChangeEvent): DetectedChange | null {
  const { type, path } = event;

  // Team config file
  if (isTeamConfigFile(path)) {
    return detectTeamChange(type, path);
  }

  // Task file
  if (isTaskFile(path)) {
    return detectTaskChange(type, path);
  }

  // Inbox file
  if (isInboxFile(path)) {
    return detectMessagesChange(type, path);
  }

  // Unknown file type (e.g., .lock files) - ignore
  if (path.endsWith('.lock')) {
    return null;
  }

  // Log unknown files for debugging
  console.log(`[ChangeDetector] Unknown file type: ${path}`);
  return {
    type: ChangeType.UNKNOWN,
    filePath: path
  };
}

/**
 * Detect team config changes
 */
function detectTeamChange(eventType: FileChangeType, filePath: string): TeamChange | null {
  const teamName = extractTeamNameFromPath(filePath);

  if (!teamName) {
    console.error(`[ChangeDetector] Could not extract team name from: ${filePath}`);
    return null;
  }

  // Team deleted
  if (eventType === FileChangeType.UNLINK) {
    return {
      type: ChangeType.TEAM_DELETED,
      teamName
    };
  }

  // Team created or updated
  const parseResult = parseTeamConfigFile(filePath);

  if (!parseResult.success) {
    console.error(`[ChangeDetector] Failed to parse team config: ${parseResult.error}`);
    return null;
  }

  const changeType = eventType === FileChangeType.ADD
    ? ChangeType.TEAM_CREATED
    : ChangeType.TEAM_UPDATED;

  return {
    type: changeType,
    teamName,
    config: parseResult.data
  };
}

/**
 * Detect task changes
 */
function detectTaskChange(eventType: FileChangeType, filePath: string): TaskChange | null {
  const teamName = extractTeamNameFromTaskPath(filePath);
  const taskId = extractTaskIdFromPath(filePath);

  if (!teamName || !taskId) {
    console.error(`[ChangeDetector] Could not extract team/task from: ${filePath}`);
    return null;
  }

  // Task deleted
  if (eventType === FileChangeType.UNLINK) {
    return {
      type: ChangeType.TASK_DELETED,
      teamName,
      taskId
    };
  }

  // Task created or updated
  const parseResult = parseTaskFile(filePath);

  if (!parseResult.success) {
    console.error(`[ChangeDetector] Failed to parse task: ${parseResult.error}`);
    return null;
  }

  const changeType = eventType === FileChangeType.ADD
    ? ChangeType.TASK_CREATED
    : ChangeType.TASK_UPDATED;

  return {
    type: changeType,
    teamName,
    taskId,
    task: parseResult.data
  };
}

/**
 * Detect inbox message changes
 */
function detectMessagesChange(eventType: FileChangeType, filePath: string): MessagesChange | null {
  // Messages don't get deleted, only updated
  if (eventType === FileChangeType.UNLINK) {
    return null;
  }

  const info = extractInboxInfoFromPath(filePath);

  if (!info) {
    console.error(`[ChangeDetector] Could not extract inbox info from: ${filePath}`);
    return null;
  }

  const parseResult = parseInboxFile(filePath);

  if (!parseResult.success) {
    console.error(`[ChangeDetector] Failed to parse inbox: ${parseResult.error}`);
    return null;
  }

  return {
    type: ChangeType.MESSAGES_UPDATED,
    teamName: info.teamName,
    agentId: info.agentId,
    messages: parseResult.data || []
  };
}

/**
 * Change detector summary for logging
 */
export function getChangeSummary(change: DetectedChange): string {
  switch (change.type) {
    case ChangeType.TEAM_CREATED:
      return `Team created: ${change.teamName}`;
    case ChangeType.TEAM_UPDATED:
      return `Team updated: ${change.teamName}`;
    case ChangeType.TEAM_DELETED:
      return `Team deleted: ${change.teamName}`;
    case ChangeType.TASK_CREATED:
      return `Task created: ${change.teamName}/${change.taskId}`;
    case ChangeType.TASK_UPDATED:
      return `Task updated: ${change.teamName}/${change.taskId}`;
    case ChangeType.TASK_DELETED:
      return `Task deleted: ${change.teamName}/${change.taskId}`;
    case ChangeType.MESSAGES_UPDATED:
      return `Messages updated: ${change.teamName}/${change.agentId} (${change.messages.length} messages)`;
    case ChangeType.UNKNOWN:
      return `Unknown file: ${change.filePath}`;
    default:
      return 'Unknown change';
  }
}
