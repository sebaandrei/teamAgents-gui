"use strict";
/**
 * Event Schema - Source of Truth
 *
 * All events in the system must follow this schema.
 * Used by both backend (storage/streaming) and frontend (display/filtering).
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventType = void 0;
/**
 * Event types supported by the system
 */
var EventType;
(function (EventType) {
    EventType["RUN_CREATED"] = "RUN_CREATED";
    EventType["RUN_UPDATED"] = "RUN_UPDATED";
    EventType["TASK_CREATED"] = "TASK_CREATED";
    EventType["TASK_UPDATED"] = "TASK_UPDATED";
    EventType["AGENT_OUTPUT"] = "AGENT_OUTPUT";
    EventType["AGENT_ERROR"] = "AGENT_ERROR";
    EventType["SYSTEM_LOG"] = "SYSTEM_LOG";
})(EventType || (exports.EventType = EventType = {}));
