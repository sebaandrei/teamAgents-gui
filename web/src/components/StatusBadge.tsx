/**
 * StatusBadge Component
 *
 * Displays status indicators for runs and tasks
 */

import type { RunStatus, TaskStatus } from '@shared/types/entities';

interface StatusBadgeProps {
  status: RunStatus | TaskStatus;
}

const statusColors: Record<string, string> = {
  pending: 'bg-gray-200 text-gray-700',
  in_progress: 'bg-blue-200 text-blue-700',
  completed: 'bg-green-200 text-green-700',
  failed: 'bg-red-200 text-red-700',
  cancelled: 'bg-gray-300 text-gray-700',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const colorClass = statusColors[status] || 'bg-gray-200 text-gray-700';

  return (
    <span
      className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded ${colorClass}`}
    >
      {status.replace('_', ' ')}
    </span>
  );
}
