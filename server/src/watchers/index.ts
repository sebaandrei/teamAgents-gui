/**
 * File Watcher Module
 *
 * Barrel export for file watching functionality
 */

// File watcher
export {
  ClaudeFileWatcher,
  createFileWatcher,
  DEFAULT_CLAUDE_DIRS
} from './file-watcher';

export type {
  FileWatcher,
  WatcherOptions,
  FileChangeCallback,
  FileChangeEvent
} from './types';

export {
  FileChangeType,
  WatcherStatus
} from './types';

// Parsers
export type {
  TeamConfig,
  TeamMember,
  TeamParseResult
} from './team-parser';

export {
  parseTeamConfigFile,
  parseTeamConfigString,
  extractTeamNameFromPath,
  isTeamConfigFile
} from './team-parser';

export type {
  ClaudeTask,
  TaskParseResult
} from './task-parser';

export {
  parseTaskFile,
  parseTaskString,
  extractTeamNameFromTaskPath,
  extractTaskIdFromPath,
  isTaskFile
} from './task-parser';

export type {
  ClaudeMessage,
  ClaudeInbox,
  MessageParseResult
} from './message-parser';

export {
  parseInboxFile,
  parseInboxString,
  extractInboxInfoFromPath,
  isInboxFile,
  generateMessageId
} from './message-parser';

// Change detector
export type {
  DetectedChange,
  TeamChange,
  TaskChange,
  MessagesChange,
  UnknownChange
} from './change-detector';

export {
  ChangeType,
  detectChange,
  getChangeSummary
} from './change-detector';
