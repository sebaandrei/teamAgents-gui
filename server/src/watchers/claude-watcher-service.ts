/**
 * Claude Watcher Service
 *
 * Connects file watcher → parsers → repository → SSE events
 * Complete integration service for Claude Code monitoring
 */

import { FileChangeEvent } from './types';
import { detectChange, ChangeType, getChangeSummary } from './change-detector';
import {
  createOrUpdateTeam,
  createOrUpdateMember,
  listMembersByTeam,
  createOrUpdateTask,
  createMessage,
  getTeamByName
} from '../db/claude-repository';
import sseManager from '../events/sse-handler';
import {
  createTeamCreatedEvent,
  createTeamUpdatedEvent,
  createMemberJoinedEvent,
  createTaskCreatedEvent,
  createTaskUpdatedEvent,
  createTaskDeletedEvent,
  createMessageSentEvent
} from '../events/claude-event-factory';
import { generateMessageId } from './message-parser';

/**
 * Process file change through complete integration flow
 */
export async function handleFileChange(event: FileChangeEvent): Promise<void> {
  try {
    // Step 1: Detect what changed using change-detector
    const change = detectChange(event);

    if (!change) {
      return; // Ignored file type
    }

    const summary = getChangeSummary(change);
    console.log(`[ClaudeWatcher] ${summary}`);

    // Step 2-4: Route to appropriate handler
    switch (change.type) {
      case ChangeType.TEAM_CREATED:
      case ChangeType.TEAM_UPDATED:
        await processTeamChange(change);
        break;

      case ChangeType.TASK_CREATED:
      case ChangeType.TASK_UPDATED:
        await processTaskChange(change);
        break;

      case ChangeType.TASK_DELETED:
        await processTaskDeleted(change);
        break;

      case ChangeType.MESSAGES_UPDATED:
        await processMessagesUpdated(change);
        break;

      default:
        console.log(`[ClaudeWatcher] Unhandled change: ${change.type}`);
    }
  } catch (error) {
    console.error('[ClaudeWatcher] Error processing file change:', error);
    // Don't throw - continue processing other files
  }
}

/**
 * Process team created/updated
 */
async function processTeamChange(change: any): Promise<void> {
  const { teamName, config } = change;

  if (!config) {
    console.error('[ClaudeWatcher] Missing team config');
    return;
  }

  // Check if team exists
  const existingTeam = getTeamByName(teamName);
  const isCreate = !existingTeam;

  // Step 2: Save to database via repository
  createOrUpdateTeam({
    team_name: teamName,
    description: config.description,
    created_at: new Date(config.createdAt).toISOString()
  });

  // Save all members
  const savedMembers = [];
  for (const member of config.members) {
    const savedMember = createOrUpdateMember({
      team_name: teamName,
      agent_id: member.agentId,
      name: member.name,
      agent_type: member.agentType,
      role: member.agentType,
      status: 'active',
      created_at: new Date(member.joinedAt).toISOString(),
      metadata: {
        model: member.model,
        color: member.color,
        cwd: member.cwd
      }
    });
    savedMembers.push(savedMember);
  }

  // Step 3: Create and emit SSE events
  if (isCreate) {
    const event = createTeamCreatedEvent(teamName, {
      team_name: teamName,
      description: config.description,
      created_at: new Date(config.createdAt).toISOString(),
      member_count: config.members.length
    });
    sseManager.broadcastClaude(event);

    // Emit member joined events
    for (const member of config.members) {
      const memberEvent = createMemberJoinedEvent(teamName, {
        agent_id: member.agentId,
        name: member.name,
        agent_type: member.agentType,
        role: member.agentType,
        joined_at: new Date(member.joinedAt).toISOString()
      });
      sseManager.broadcastClaude(memberEvent);
    }
  } else {
    const event = createTeamUpdatedEvent(teamName, {
      team_name: teamName,
      description: config.description,
      member_count: config.members.length
    });
    sseManager.broadcastClaude(event);
  }
}

/**
 * Process task created/updated
 */
async function processTaskChange(change: any): Promise<void> {
  const { teamName, taskId, task } = change;

  if (!task) {
    console.error('[ClaudeWatcher] Missing task data');
    return;
  }

  const isCreate = change.type === ChangeType.TASK_CREATED;

  // Step 2: Save to database
  createOrUpdateTask({
    team_name: teamName,
    task_id: taskId,
    subject: task.subject,
    description: task.description,
    status: task.status,
    owner: task.owner,
    active_form: task.activeForm,
    blocks: task.blocks || [],
    blocked_by: task.blockedBy || [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    metadata: task.metadata
  });

  // Step 3: Create and emit SSE event
  if (isCreate) {
    const event = createTaskCreatedEvent(teamName, {
      task_id: taskId,
      subject: task.subject,
      description: task.description,
      status: task.status,
      owner: task.owner,
      created_at: new Date().toISOString()
    });
    sseManager.broadcastClaude(event);
  } else {
    const event = createTaskUpdatedEvent(teamName, {
      task_id: taskId,
      subject: task.subject,
      status: task.status,
      owner: task.owner,
      blocks: task.blocks,
      blocked_by: task.blockedBy,
      updated_at: new Date().toISOString()
    });
    sseManager.broadcastClaude(event);
  }
}

/**
 * Process task deleted
 */
async function processTaskDeleted(change: any): Promise<void> {
  const { teamName, taskId } = change;

  // Step 3: Emit SSE event (no DB write needed for deletes)
  const event = createTaskDeletedEvent(teamName, {
    task_id: taskId
  });
  sseManager.broadcastClaude(event);
}

/**
 * Process messages updated
 */
async function processMessagesUpdated(change: any): Promise<void> {
  const { teamName, agentId, messages } = change;

  if (!messages || messages.length === 0) {
    return;
  }

  // Process each message
  for (const message of messages) {
    const messageId = generateMessageId(message);

    // Step 2: Save to database
    createMessage({
      team_name: teamName,
      message_id: messageId,
      from_agent: message.from,
      to_agent: agentId,
      message_type: 'message',
      summary: message.summary,
      content: message.text,
      timestamp: message.timestamp,
      metadata: {
        color: message.color,
        read: message.read
      }
    });

    // Step 3: Create and emit SSE event
    const event = createMessageSentEvent(teamName, {
      message_id: messageId,
      from_agent: message.from,
      to_agent: agentId,
      message_type: 'message',
      summary: message.summary,
      content: message.text,
      timestamp: message.timestamp
    });
    sseManager.broadcastClaude(event);
  }
}

/**
 * Initialize the Claude watcher service
 */
export function initClaudeWatcherService(): void {
  console.log('[ClaudeWatcher] Service initialized');
}
