import { TaskPriority } from '../../types/task';

interface PriorityBadgeProps {
  priority: TaskPriority;
}

function PrioritySignalBars({ priority }: { priority: TaskPriority }) {
  const level = priority === 'High' ? 3 : priority === 'Medium' ? 2 : 1;
  const activeColor =
    priority === 'High'
      ? 'bg-rose-600'
      : priority === 'Medium'
        ? 'bg-amber-500'
        : 'bg-sky-600';

  return (
    <span
      aria-hidden="true"
      className="inline-flex items-end gap-[2px] self-center"
    >
      <span className={`h-1.5 w-[2.5px] rounded-[1px] ${activeColor}`} />
      <span
        className={`h-2.5 w-[2.5px] rounded-[1px] ${
          level >= 2 ? activeColor : 'bg-slate-300'
        }`}
      />
      <span
        className={`h-3.5 w-[2.5px] rounded-[1px] ${
          level >= 3 ? activeColor : 'bg-slate-300'
        }`}
      />
    </span>
  );
}

const PRIORITY_CONTAINER: Record<TaskPriority, string> = {
  High: 'border-rose-200/90 bg-rose-50/60 text-rose-800',
  Medium: 'border-amber-200/90 bg-amber-50/60 text-amber-800',
  Low: 'border-slate-200 bg-slate-50 text-slate-700',
};

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[5px] border px-2 py-0.5 text-xs font-medium ${PRIORITY_CONTAINER[priority]}`}
    >
      <PrioritySignalBars priority={priority} />
      <span>{priority}</span>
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
      <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-emerald-200/90 bg-emerald-50/70 px-2 py-0.5 text-xs font-medium text-emerald-800">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-[2px] bg-emerald-600"
        />
        Completed
      </span>
    );
  }

  if (overdue) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-rose-300 bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-800">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-[2px] bg-rose-600"
        />
        Overdue
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-[5px] border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700">
      <span
        aria-hidden="true"
        className="h-1.5 w-1.5 rounded-full border-[1.5px] border-indigo-600"
      />
      Active
    </span>
  );
}
