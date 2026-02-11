/**
 * Team Hierarchy Tree Component
 *
 * Left panel showing all teams and their members
 */

import React, { useEffect } from 'react';
import { TeamNode } from './TeamNode';
import { useClaudeStore } from '../../store/claude-store';

export const TeamHierarchyTree: React.FC = () => {
  const teams = useClaudeStore((state) => state.teams);
  const teamDetails = useClaudeStore((state) => state.teamDetails);
  const activeTeam = useClaudeStore((state) => state.activeTeam);
  const teamsLoading = useClaudeStore((state) => state.teamsLoading);
  const fetchTeams = useClaudeStore((state) => state.fetchTeams);
  const setActiveTeam = useClaudeStore((state) => state.setActiveTeam);

  // Fetch teams on mount
  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  const handleSelectTeam = (teamName: string) => {
    setActiveTeam(teamName);
  };

  const teamsArray = Array.from(teams.values());

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800">
      <div className="flex-shrink-0 px-4 py-3 border-b border-gray-200 dark:border-gray-800">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Teams
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          {teamsArray.length} {teamsArray.length === 1 ? 'team' : 'teams'}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto p-3">
        {teamsLoading.isLoading && teamsArray.length === 0 && (
          <div className="flex items-center justify-center h-32 text-sm text-gray-500 dark:text-gray-400">
            Loading teams...
          </div>
        )}

        {teamsLoading.error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-800 dark:text-red-200">
              {teamsLoading.error}
            </p>
          </div>
        )}

        {!teamsLoading.isLoading &&
          !teamsLoading.error &&
          teamsArray.length === 0 && (
            <div className="flex flex-col items-center justify-center h-32 text-center px-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No teams found
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                Teams will appear here when Claude Code creates them
              </p>
            </div>
          )}

        {teamsArray.length > 0 && (
          <div className="space-y-1">
            {teamsArray.map((team) => {
              const detail = teamDetails.get(team.team_name);
              const teamWithDetails = detail || {
                ...team,
                members: [],
              };

              return (
                <TeamNode
                  key={team.team_name}
                  team={teamWithDetails}
                  isActive={activeTeam === team.team_name}
                  onSelect={handleSelectTeam}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
