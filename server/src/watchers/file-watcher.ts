/**
 * File Watcher Implementation
 *
 * Monitors Claude Code directories (~/.claude/teams/ and ~/.claude/tasks/)
 * for file changes using chokidar
 */

import chokidar, { FSWatcher } from 'chokidar';
import { homedir } from 'os';
import { join } from 'path';
import { existsSync, mkdirSync } from 'fs';
import {
  FileWatcher,
  WatcherOptions,
  FileChangeCallback,
  FileChangeEvent,
  FileChangeType,
  WatcherStatus
} from './types';

/**
 * Default Claude Code directories
 */
export const DEFAULT_CLAUDE_DIRS = {
  teams: join(homedir(), '.claude', 'teams'),
  tasks: join(homedir(), '.claude', 'tasks')
};

/**
 * Debounce helper
 */
function debounce<T extends unknown[]>(
  fn: (...args: T) => void | Promise<void>,
  delayMs: number
): (...args: T) => void {
  let timeoutId: NodeJS.Timeout | null = null;

  return (...args: T): void => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      timeoutId = null;
      void fn(...args);
    }, delayMs);
  };
}

/**
 * ClaudeFileWatcher implementation
 */
export class ClaudeFileWatcher implements FileWatcher {
  private watcher: FSWatcher | null = null;
  private status: WatcherStatus = WatcherStatus.STOPPED;
  private callbacks: Set<FileChangeCallback> = new Set();
  private options: Required<WatcherOptions>;

  constructor(options?: Partial<WatcherOptions>) {
    const paths = options?.paths || [
      DEFAULT_CLAUDE_DIRS.teams,
      DEFAULT_CLAUDE_DIRS.tasks
    ];

    this.options = {
      paths,
      debounceMs: options?.debounceMs ?? 100,
      ignoreInitial: options?.ignoreInitial ?? false, // Scan existing files on startup
      persistent: options?.persistent ?? true
    };
  }

  /**
   * Ensure watched directories exist
   */
  private ensureDirectories(): void {
    for (const path of this.options.paths) {
      if (!existsSync(path)) {
        try {
          mkdirSync(path, { recursive: true });
          console.log(`[FileWatcher] Created directory: ${path}`);
        } catch (error) {
          console.warn(`[FileWatcher] Failed to create directory ${path}:`, error);
        }
      }
    }
  }

  /**
   * Emit file change event to all callbacks
   */
  private emit(event: FileChangeEvent): void {
    this.callbacks.forEach((callback) => {
      try {
        void callback(event);
      } catch (error) {
        console.error('[FileWatcher] Error in callback:', error);
      }
    });
  }

  /**
   * Create debounced event handler
   */
  private createEventHandler(type: FileChangeType): (path: string) => void {
    const handler = (path: string): void => {
      const event: FileChangeEvent = {
        type,
        path,
        timestamp: new Date().toISOString()
      };

      console.log(`[FileWatcher] ${type.toUpperCase()}: ${path}`);
      this.emit(event);
    };

    return debounce(handler, this.options.debounceMs);
  }

  /**
   * Start watching directories
   */
  async start(): Promise<void> {
    if (this.status === WatcherStatus.RUNNING) {
      console.warn('[FileWatcher] Already running');
      return;
    }

    try {
      this.status = WatcherStatus.STARTING;
      console.log('[FileWatcher] Starting watcher...');
      console.log('[FileWatcher] Options:', {
        ignoreInitial: this.options.ignoreInitial,
        paths: this.options.paths,
        debounceMs: this.options.debounceMs
      });

      // Ensure directories exist
      this.ensureDirectories();

      // Create chokidar watcher
      const chokidarOptions = {
        ignored: /(^|[/\\])\\./, // Ignore hidden files (filenames starting with .)
        ignoreInitial: false, // Always scan existing files on startup (hardcoded)
        persistent: this.options.persistent,
        awaitWriteFinish: {
          stabilityThreshold: 50,
          pollInterval: 10
        }
      };

      console.log('[FileWatcher] Chokidar options:', chokidarOptions);
      this.watcher = chokidar.watch(this.options.paths, chokidarOptions);

      // Set up event handlers with debouncing
      const onAdd = this.createEventHandler(FileChangeType.ADD);
      const onChange = this.createEventHandler(FileChangeType.CHANGE);
      const onUnlink = this.createEventHandler(FileChangeType.UNLINK);

      this.watcher
        .on('add', onAdd)
        .on('change', onChange)
        .on('unlink', onUnlink)
        .on('error', (error) => {
          console.error('[FileWatcher] Error:', error);
          this.status = WatcherStatus.ERROR;
        })
        .on('ready', () => {
          this.status = WatcherStatus.RUNNING;
          console.log('[FileWatcher] Watching directories:');
          this.options.paths.forEach((path) => {
            console.log(`  - ${path}`);
          });
        });

    } catch (error) {
      this.status = WatcherStatus.ERROR;
      console.error('[FileWatcher] Failed to start:', error);
      throw error;
    }
  }

  /**
   * Stop watching directories
   */
  async stop(): Promise<void> {
    if (this.status === WatcherStatus.STOPPED) {
      console.warn('[FileWatcher] Already stopped');
      return;
    }

    try {
      console.log('[FileWatcher] Stopping watcher...');

      if (this.watcher) {
        await this.watcher.close();
        this.watcher = null;
      }

      this.status = WatcherStatus.STOPPED;
      console.log('[FileWatcher] Watcher stopped');
    } catch (error) {
      console.error('[FileWatcher] Error stopping watcher:', error);
      throw error;
    }
  }

  /**
   * Get current watcher status
   */
  getStatus(): WatcherStatus {
    return this.status;
  }

  /**
   * Subscribe to file change events
   */
  on(callback: FileChangeCallback): void {
    this.callbacks.add(callback);
  }

  /**
   * Unsubscribe from file change events
   */
  off(callback: FileChangeCallback): void {
    this.callbacks.delete(callback);
  }

  /**
   * Get number of active callbacks
   */
  getCallbackCount(): number {
    return this.callbacks.size;
  }
}

/**
 * Create a new file watcher instance
 */
export function createFileWatcher(options?: Partial<WatcherOptions>): FileWatcher {
  return new ClaudeFileWatcher(options);
}
