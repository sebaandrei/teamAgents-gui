/**
 * File Watcher Type Definitions
 *
 * Types for the file watching system that monitors Claude Code directories
 */

/**
 * File change event types
 */
export enum FileChangeType {
  ADD = 'add',
  CHANGE = 'change',
  UNLINK = 'unlink'
}

/**
 * File change event payload
 */
export interface FileChangeEvent {
  type: FileChangeType;
  path: string;
  timestamp: string; // ISO8601
}

/**
 * Watcher configuration options
 */
export interface WatcherOptions {
  /**
   * Directories to watch
   */
  paths: string[];

  /**
   * Debounce delay in milliseconds (default: 100)
   */
  debounceMs?: number;

  /**
   * Whether to watch for file changes immediately (default: false)
   */
  ignoreInitial?: boolean;

  /**
   * Whether to continue watching if directory doesn't exist (default: true)
   */
  persistent?: boolean;
}

/**
 * File change callback function
 */
export type FileChangeCallback = (event: FileChangeEvent) => void | Promise<void>;

/**
 * Watcher status
 */
export enum WatcherStatus {
  STOPPED = 'stopped',
  STARTING = 'starting',
  RUNNING = 'running',
  ERROR = 'error'
}

/**
 * Watcher instance interface
 */
export interface FileWatcher {
  /**
   * Start watching directories
   */
  start(): Promise<void>;

  /**
   * Stop watching directories
   */
  stop(): Promise<void>;

  /**
   * Get current watcher status
   */
  getStatus(): WatcherStatus;

  /**
   * Subscribe to file change events
   */
  on(callback: FileChangeCallback): void;

  /**
   * Unsubscribe from file change events
   */
  off(callback: FileChangeCallback): void;
}
