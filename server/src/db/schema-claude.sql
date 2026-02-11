-- Claude Code Observer Database Schema
-- Tables for storing Claude Code team data from ~/.claude/teams/ and ~/.claude/tasks/

-- Claude Teams table
CREATE TABLE IF NOT EXISTS claude_teams (
  team_name TEXT PRIMARY KEY,
  description TEXT,
  created_at TEXT NOT NULL,
  metadata TEXT  -- JSON string for additional data
);

CREATE INDEX IF NOT EXISTS idx_claude_teams_created_at ON claude_teams(created_at);

-- Claude Team Members table
CREATE TABLE IF NOT EXISTS claude_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_name TEXT NOT NULL,
  agent_id TEXT NOT NULL,
  name TEXT NOT NULL,
  agent_type TEXT,
  role TEXT,
  status TEXT,
  created_at TEXT NOT NULL,
  metadata TEXT,  -- JSON string
  FOREIGN KEY (team_name) REFERENCES claude_teams(team_name) ON DELETE CASCADE,
  UNIQUE(team_name, agent_id)
);

CREATE INDEX IF NOT EXISTS idx_claude_members_team ON claude_members(team_name);
CREATE INDEX IF NOT EXISTS idx_claude_members_agent ON claude_members(agent_id);

-- Claude Tasks table
CREATE TABLE IF NOT EXISTS claude_tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_name TEXT NOT NULL,
  task_id TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL CHECK(status IN ('pending', 'in_progress', 'completed', 'deleted')),
  owner TEXT,
  active_form TEXT,
  blocks TEXT,  -- JSON array of task IDs
  blocked_by TEXT,  -- JSON array of task IDs
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  metadata TEXT,  -- JSON string
  FOREIGN KEY (team_name) REFERENCES claude_teams(team_name) ON DELETE CASCADE,
  UNIQUE(team_name, task_id)
);

CREATE INDEX IF NOT EXISTS idx_claude_tasks_team ON claude_tasks(team_name);
CREATE INDEX IF NOT EXISTS idx_claude_tasks_task_id ON claude_tasks(task_id);
CREATE INDEX IF NOT EXISTS idx_claude_tasks_status ON claude_tasks(status);
CREATE INDEX IF NOT EXISTS idx_claude_tasks_owner ON claude_tasks(owner);
CREATE INDEX IF NOT EXISTS idx_claude_tasks_updated ON claude_tasks(updated_at);

-- Claude Messages table
CREATE TABLE IF NOT EXISTS claude_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  team_name TEXT NOT NULL,
  message_id TEXT NOT NULL,
  from_agent TEXT NOT NULL,
  to_agent TEXT,
  message_type TEXT NOT NULL,
  summary TEXT,
  content TEXT NOT NULL,
  timestamp TEXT NOT NULL,
  metadata TEXT,  -- JSON string
  FOREIGN KEY (team_name) REFERENCES claude_teams(team_name) ON DELETE CASCADE,
  UNIQUE(team_name, message_id)
);

CREATE INDEX IF NOT EXISTS idx_claude_messages_team ON claude_messages(team_name);
CREATE INDEX IF NOT EXISTS idx_claude_messages_from ON claude_messages(from_agent);
CREATE INDEX IF NOT EXISTS idx_claude_messages_to ON claude_messages(to_agent);
CREATE INDEX IF NOT EXISTS idx_claude_messages_ts ON claude_messages(timestamp);
CREATE INDEX IF NOT EXISTS idx_claude_messages_team_ts ON claude_messages(team_name, timestamp);
