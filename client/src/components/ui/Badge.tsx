import { TaskPriority } from '../../types/task';

interface PriorityBadgeProps {
  priority: TaskPriority;
}

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  High: 'bg-rose-50/90 text-rose-700 ring-rose-600/20',
  Medium: 'bg-amber-50/90 text-amber-700 ring-amber-600/20',
  Low: 'bg-slate-100 text-slate-600 ring-slate-500/15',
};

const PRIORITY_DOTS: Record<TaskPriority, string> = {
  High: 'bg-rose-500',
  Medium: 'bg-amber-500',
  Low: 'bg-slate-400',
};

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${PRIORITY_STYLES[priority]}`}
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
      <span className="inline-flex items-center rounded-md bg-emerald-50/90 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-600/20 ring-inset">
        Completed
      </span>
    );
  }

  if (overdue) {
    return (
      <span className="inline-flex items-center rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-600/25 ring-inset">
        Overdue
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-md bg-indigo-50/80 px-2 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-indigo-600/20 ring-inset">
      Active
    </span>
  );
}
