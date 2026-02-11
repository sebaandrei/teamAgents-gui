/**
 * Team Node Component
 *
 * Displays team with expandable/collapsible member list
 */

import React, { useState } from 'react';
import { MemberNode } from './MemberNode';
import type { ClaudeTeamDetail } from '@shared/types/claude-entities';

interface TeamNodeProps {
  team: ClaudeTeamDetail;
  isActive: boolean;
  onSelect: (teamName: string) => void;
}

export const TeamNode: React.FC<TeamNodeProps> = ({
  team,
  isActive,
  onSelect,
}) => {
  const [isExpanded, setIsExpanded] = useState(isActive);

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
    if (!isExpanded) {
      onSelect(team.team_name);
    }
  };

  // Identify leader (typically the first member or one with "lead" in name/role)
  const leaderIndex = team.members.findIndex(
    (m) =>
      m.name.toLowerCase().includes('lead') ||
      m.role?.toLowerCase().includes('lead') ||
      m.agent_type?.toLowerCase().includes('lead')
  );

  return (
    <div className="mb-2">
      <button
        onClick={handleToggle}
        className={`w-full flex items-center gap-2 py-2 px-3 rounded-lg transition-all ${
          isActive
            ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-900 dark:text-blue-100 font-medium'
            : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
        }`}
      >
        <span className="text-lg flex-shrink-0">
          {isExpanded ? '▼' : '▶'}
        </span>
        <span className="text-lg">📁</span>
        <div className="flex-1 text-left min-w-0">
          <div className="text-sm font-medium truncate">{team.team_name}</div>
          {team.description && (
            <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
              {team.description}
            </div>
          )}
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
          {team.member_count}
        </span>
      </button>

      {isExpanded && team.members.length > 0 && (
        <div className="ml-6 mt-1 space-y-0.5 border-l-2 border-gray-200 dark:border-gray-700 pl-2">
          {team.members.map((member, index) => (
            <MemberNode
              key={member.agent_id}
              member={member}
              isLeader={index === leaderIndex}
            />
          ))}
        </div>
      )}
    </div>
  );
};
