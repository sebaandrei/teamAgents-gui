/**
 * Role Icon Component
 *
 * Displays appropriate icon for agent roles
 */

import React from 'react';

interface RoleIconProps {
  role?: string;
  agentType?: string;
  isLeader?: boolean;
  className?: string;
}

export const RoleIcon: React.FC<RoleIconProps> = ({
  role,
  agentType,
  isLeader,
  className = '',
}) => {
  const getIcon = () => {
    if (isLeader) {
      return '👑';
    }

    const type = (agentType || role || '').toLowerCase();

    if (type.includes('backend') || type.includes('server')) {
      return '🔧';
    }
    if (type.includes('frontend') || type.includes('ui')) {
      return '⚛️';
    }
    if (type.includes('data') || type.includes('schema')) {
      return '💾';
    }
    if (type.includes('qa') || type.includes('test') || type.includes('devex')) {
      return '✅';
    }
    if (type.includes('researcher') || type.includes('explore')) {
      return '🔍';
    }
    if (type.includes('lead') || type.includes('manager')) {
      return '👑';
    }

    return '🤖';
  };

  return <span className={className}>{getIcon()}</span>;
};
