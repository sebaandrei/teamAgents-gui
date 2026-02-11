/**
 * Member Node Component
 *
 * Displays individual team member in hierarchy tree
 */

import React from 'react';
import { RoleIcon } from './RoleIcon';
import type { ClaudeMember } from '@shared/types/claude-entities';

interface MemberNodeProps {
  member: ClaudeMember;
  isLeader?: boolean;
}

export const MemberNode: React.FC<MemberNodeProps> = ({ member, isLeader }) => {
  const statusColor = member.status
    ? member.status === 'active'
      ? 'bg-green-500'
      : member.status === 'idle'
      ? 'bg-yellow-500'
      : 'bg-gray-500'
    : 'bg-gray-400';

  return (
    <div className="flex items-center gap-2 py-1.5 px-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded transition-colors">
      <RoleIcon
        role={member.role}
        agentType={member.agent_type}
        isLeader={isLeader}
        className="text-lg"
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
            {member.name}
          </span>
          {member.status && (
            <span
              className={`w-2 h-2 rounded-full ${statusColor} flex-shrink-0`}
              title={member.status}
            />
          )}
        </div>
        {(member.role || member.agent_type) && (
          <span className="text-xs text-gray-500 dark:text-gray-400 truncate block">
            {member.role || member.agent_type}
          </span>
        )}
      </div>
    </div>
  );
};
