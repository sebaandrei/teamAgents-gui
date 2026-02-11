"use strict";
/**
 * Core Entity Types
 *
 * Defines the main entities in the system: Run, Task, Agent
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgentStatus = exports.TaskStatus = exports.RunStatus = void 0;
/**
 * Run status values
 */
var RunStatus;
(function (RunStatus) {
    RunStatus["PENDING"] = "pending";
    RunStatus["IN_PROGRESS"] = "in_progress";
    RunStatus["COMPLETED"] = "completed";
    RunStatus["FAILED"] = "failed";
    RunStatus["CANCELLED"] = "cancelled";
})(RunStatus || (exports.RunStatus = RunStatus = {}));
/**
 * Task status values
 */
var TaskStatus;
(function (TaskStatus) {
    TaskStatus["PENDING"] = "pending";
    TaskStatus["IN_PROGRESS"] = "in_progress";
    TaskStatus["COMPLETED"] = "completed";
    TaskStatus["FAILED"] = "failed";
    TaskStatus["CANCELLED"] = "cancelled";
})(TaskStatus || (exports.TaskStatus = TaskStatus = {}));
/**
 * Agent status values
 */
var AgentStatus;
(function (AgentStatus) {
    AgentStatus["IDLE"] = "idle";
    AgentStatus["ACTIVE"] = "active";
    AgentStatus["DISCONNECTED"] = "disconnected";
})(AgentStatus || (exports.AgentStatus = AgentStatus = {}));
