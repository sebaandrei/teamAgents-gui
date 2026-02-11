/**
 * Claude Event Factory
 *
 * Helper functions for creating Claude events with auto-generated IDs and timestamps
 */

import { v4 as uuidv4 } from 'uuid';
import {
  ClaudeEvent,
  ClaudeEventType,
  ClaudeTeamCreatedEvent,
  ClaudeTeamUpdatedEvent,
  ClaudeTeamDeletedEvent,
  ClaudeMemberJoinedEvent,
  ClaudeMemberLeftEvent,
  ClaudeMemberUpdatedEvent,
  ClaudeTaskCreatedEvent,
  ClaudeTaskUpdatedEvent,
  ClaudeTaskDeletedEvent,
  ClaudeMessageSentEvent,
  ClaudeTeamCreatedPayload,
  ClaudeTeamUpdatedPayload,
  ClaudeTeamDeletedPayload,
  ClaudeMemberJoinedPayload,
  ClaudeMemberLeftPayload,
  ClaudeMemberUpdatedPayload,
  ClaudeTaskCreatedPayload,
  ClaudeTaskUpdatedPayload,
  ClaudeTaskDeletedPayload,
  ClaudeMessageSentPayload
} from '../../../shared/types/claude-events';

/**
 * Create Claude team created event
 */
export function createTeamCreatedEvent(
  teamName: string,
  payload: ClaudeTeamCreatedPayload
): ClaudeTeamCreatedEvent {
  return {
    event_id: uuidv4(),
    ts: new Date().toISOString(),
    team_name: teamName,
    type: ClaudeEventType.CLAUDE_TEAM_CREATED,
    payload
  };
}

/**
 * Create Claude team updated event
 */
export function createTeamUpdatedEvent(
  teamName: string,
  payload: ClaudeTeamUpdatedPayload
): ClaudeTeamUpdatedEvent {
  return {
    event_id: uuidv4(),
    ts: new Date().toISOString(),
    team_name: teamName,
    type: ClaudeEventType.CLAUDE_TEAM_UPDATED,
    payload
  };
}

/**
 * Create Claude team deleted event
 */
export function createTeamDeletedEvent(
  teamName: string,
  payload: ClaudeTeamDeletedPayload
): ClaudeTeamDeletedEvent {
  return {
    event_id: uuidv4(),
    ts: new Date().toISOString(),
    team_name: teamName,
    type: ClaudeEventType.CLAUDE_TEAM_DELETED,
    payload
  };
}

/**
 * Create Claude member joined event
 */
export function createMemberJoinedEvent(
  teamName: string,
  payload: ClaudeMemberJoinedPayload
): ClaudeMemberJoinedEvent {
  return {
    event_id: uuidv4(),
    ts: new Date().toISOString(),
    team_name: teamName,
    type: ClaudeEventType.CLAUDE_MEMBER_JOINED,
    payload
  };
}

/**
 * Create Claude member left event
 */
export function createMemberLeftEvent(
  teamName: string,
  payload: ClaudeMemberLeftPayload
): ClaudeMemberLeftEvent {
  return {
    event_id: uuidv4(),
    ts: new Date().toISOString(),
    team_name: teamName,
    type: ClaudeEventType.CLAUDE_MEMBER_LEFT,
    payload
  };
}

/**
 * Create Claude member updated event
 */
export function createMemberUpdatedEvent(
  teamName: string,
  payload: ClaudeMemberUpdatedPayload
): ClaudeMemberUpdatedEvent {
  return {
    event_id: uuidv4(),
    ts: new Date().toISOString(),
    team_name: teamName,
    type: ClaudeEventType.CLAUDE_MEMBER_UPDATED,
    payload
  };
}

/**
 * Create Claude task created event
 */
export function createTaskCreatedEvent(
  teamName: string,
  payload: ClaudeTaskCreatedPayload
): ClaudeTaskCreatedEvent {
  return {
    event_id: uuidv4(),
    ts: new Date().toISOString(),
    team_name: teamName,
    type: ClaudeEventType.CLAUDE_TASK_CREATED,
    payload
  };
}

/**
 * Create Claude task updated event
 */
export function createTaskUpdatedEvent(
  teamName: string,
  payload: ClaudeTaskUpdatedPayload
): ClaudeTaskUpdatedEvent {
  return {
    event_id: uuidv4(),
    ts: new Date().toISOString(),
    team_name: teamName,
    type: ClaudeEventType.CLAUDE_TASK_UPDATED,
    payload
  };
}

/**
 * Create Claude task deleted event
 */
export function createTaskDeletedEvent(
  teamName: string,
  payload: ClaudeTaskDeletedPayload
): ClaudeTaskDeletedEvent {
  return {
    event_id: uuidv4(),
    ts: new Date().toISOString(),
    team_name: teamName,
    type: ClaudeEventType.CLAUDE_TASK_DELETED,
    payload
  };
}

/**
 * Create Claude message sent event
 */
export function createMessageSentEvent(
  teamName: string,
  payload: ClaudeMessageSentPayload
): ClaudeMessageSentEvent {
  return {
    event_id: uuidv4(),
    ts: new Date().toISOString(),
    team_name: teamName,
    type: ClaudeEventType.CLAUDE_MESSAGE_SENT,
    payload
  };
}
