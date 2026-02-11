/**
 * Integration Handler
 *
 * Connects file watcher → parsers → database → SSE events
 */

import { FileChangeEvent } from './types';
import { detectChange, ChangeType } from './change-detector';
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
  createMemberUpdatedEvent,
  createTaskCreatedEvent,
  createTaskUpdatedEvent,
  createTaskDeletedEvent,
  createMessageSentEvent
} from '../events/claude-event-factory';
import { generateMessageId } from './message-parser';

/**
 * Process file change and trigger full integration flow
 */
export async function processFileChange(fileEvent: FileChangeEvent): Promise<void> {
  try {
    // Detect what changed
    const change = detectChange(fileEvent);

    if (!change) {
      // Unknown or ignored file type
      return;
    }

    console.log(`[Integration] Processing: ${change.type}`);

    // Route to appropriate handler
    switch (change.type) {
      case ChangeType.TEAM_CREATED:
      case ChangeType.TEAM_UPDATED:
        await handleTeamChange(change);
        break;

      case ChangeType.TASK_CREATED:
      case ChangeType.TASK_UPDATED:
        await handleTaskChange(change);
        break;

      case ChangeType.TASK_DELETED:
        await handleTaskDeleted(change);
        break;

      case ChangeType.MESSAGES_UPDATED:
        await handleMessagesChange(change);
        break;

      case ChangeType.TEAM_DELETED:
        // Team deletion is not currently supported
        console.log(`[Integration] Team deletion detected: ${change.teamName}`);
        break;

      default:
        console.log(`[Integration] Unhandled change type: ${change.type}`);
    }
  } catch (error) {
    console.error('[Integration] Error processing file change:', error);
    // Don't throw - continue processing other files
  }
}

/**
 * Handle team created/updated
 */
async function handleTeamChange(change: any): Promise<void> {
  if (!change.config) {
    console.error('[Integration] Team change missing config data');
    return;
  }

  const { team_name, description, members } = change.config;

  // Get existing team to determine if this is create or update
  const existingTeam = getTeamByName(team_name);
  const isCreate = !existingTeam;

  // Save team to database
  const team = createOrUpdateTeam({
    team_name,
    description,
    created_at: new Date(change.config.createdAt).toISOString()
  });

  // Save members
  const memberPromises = members.map((member: any) =>
    createOrUpdateMember({
      team_name,
      agent_id: member.agentId,
      name: member.name,
      agent_type: member.agentType,
      role: member.agentType,
      status: 'active',
      created_at: new Date(member.joinedAt).toISOString(),
      metadata: {
        model: member.model,
        color: member.color
      }
    })
  );

  await Promise.all(memberPromises);

  // Emit SSE event
  if (isCreate) {
    const event = createTeamCreatedEvent(team_name, {
      team_name,
      description,
      created_at: team.created_at,
      member_count: members.length
    });
    sseManager.broadcastClaude(event);
    console.log(`[Integration] Team created: ${team_name} (${members.length} members)`);
  } else {
    const event = createTeamUpdatedEvent(team_name, {
      team_name,
      description,
      member_count: members.length
    });
    sseManager.broadcastClaude(event);
    console.log(`[Integration] Team updated: ${team_name}`);
  }

  // Emit member join events for new members
  const existingMembers = listMembersByTeam(team_name);
  const existingMemberIds = new Set(existingMembers.map(m => m.agent_id));

  for (const member of members) {
    if (!existingMemberIds.has(member.agentId)) {
      const memberEvent = createMemberJoinedEvent(team_name, {
        agent_id: member.agentId,
        name: member.name,
        agent_type: member.agentType,
        role: member.agentType,
        joined_at: new Date(member.joinedAt).toISOString()
      });
      sseManager.broadcastClaude(memberEvent);
    }
  }
}

/**
 * Handle task created/updated
 */
async function handleTaskChange(change: any): Promise<void> {
  if (!change.task) {
    console.error('[Integration] Task change missing task data');
    return;
  }

  const { teamName, taskId, task } = change;
  const isCreate = change.type === ChangeType.TASK_CREATED;

  // Save task to database
  const savedTask = createOrUpdateTask({
    team_name: teamName,
    task_id: taskId,
    subject: task.subject,
    description: task.description,
    status: task.status,
    owner: task.owner,
    active_form: task.activeForm,
    blocks: task.blocks,
    blocked_by: task.blockedBy,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    metadata: task.metadata
  });

  // Emit SSE event
  if (isCreate) {
    const event = createTaskCreatedEvent(teamName, {
      task_id: taskId,
      subject: task.subject,
      description: task.description,
      status: task.status,
      owner: task.owner,
      created_at: savedTask.created_at
    });
    sseManager.broadcastClaude(event);
    console.log(`[Integration] Task created: ${teamName}/${taskId} - ${task.subject}`);
  } else {
    const event = createTaskUpdatedEvent(teamName, {
      task_id: taskId,
      subject: task.subject,
      status: task.status,
      owner: task.owner,
      blocks: task.blocks,
      blocked_by: task.blockedBy,
      updated_at: savedTask.updated_at
    });
    sseManager.broadcastClaude(event);
    console.log(`[Integration] Task updated: ${teamName}/${taskId} - ${task.status}`);
  }
}

/**
 * Handle task deleted
 */
async function handleTaskDeleted(change: any): Promise<void> {
  const { teamName, taskId } = change;

  // Emit SSE event (we don't delete from DB, just mark as deleted)
  const event = createTaskDeletedEvent(teamName, {
    task_id: taskId
  });
  sseManager.broadcastClaude(event);
  console.log(`[Integration] Task deleted: ${teamName}/${taskId}`);
}

/**
 * Handle messages updated
 */
async function handleMessagesChange(change: any): Promise<void> {
  if (!change.messages || change.messages.length === 0) {
    return;
  }

  const { teamName, agentId, messages } = change;

  // Save each message to database and emit event
  for (const message of messages) {
    const messageId = generateMessageId(message);

    // Save to database
    createMessage({
      team_name: teamName,
      message_id: messageId,
      from_agent: message.from,
      to_agent: agentId, // inbox owner
      message_type: 'message',
      summary: message.summary,
      content: message.text,
      timestamp: message.timestamp,
      metadata: {
        color: message.color,
        read: message.read
      }
    });

    // Emit SSE event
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

  console.log(`[Integration] Messages updated: ${teamName}/${agentId} (${messages.length} messages)`);
}
