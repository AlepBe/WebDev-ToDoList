import { TaskPriority } from '../../types/task';

interface PriorityBadgeProps {
  priority: TaskPriority;
}

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  High: 'bg-rose-50 text-rose-700 border-rose-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-sky-50 text-sky-700 border-sky-200',
};

const PRIORITY_DOTS: Record<TaskPriority, string> = {
  High: 'bg-rose-500',
  Medium: 'bg-amber-500',
  Low: 'bg-sky-500',
};

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${PRIORITY_STYLES[priority]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOTS[priority]}`}
        aria-hidden="true"
      />
      {priority}
    </span>
  );
}

interface StatusBadgeProps {
  completed: boolean;
  overdue?: boolean;
}

export function StatusBadge({ completed, overdue = false }: StatusBadgeProps) {
  if (completed) {
    return (
      <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
        Completed
      </span>
    );
  }

  if (overdue) {
    return (
      <span className="inline-flex items-center rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
        Overdue
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
      Active
    </span>
  );
}
