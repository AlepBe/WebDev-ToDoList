import {
  TASK_STATUS_META,
  TaskPriority,
  TaskStatus,
} from '../../types/task';

interface CategoryBadgeProps {
  category: string;
}

function getCategoryClasses(category: string): string {
  const key = category.trim().toLowerCase();
  if (key === 'design') {
    return 'bg-tf-coral text-white';
  }
  if (key === 'frontend') {
    return 'bg-tf-lavender text-white';
  }
  if (key === 'backend') {
    return 'bg-neutral-900 text-white';
  }
  if (key === 'research') {
    return 'bg-amber-400/90 text-black';
  }
  return 'bg-tf-lavender-light text-tf-lavender-deep';
}

export function CategoryBadge({ category }: CategoryBadgeProps) {
  return (
    <span
      className={`inline-flex min-w-[78px] items-center justify-center rounded-full px-3 py-1 text-xs font-medium tracking-tight ${getCategoryClasses(category)}`}
    >
      {category}
    </span>
  );
}

interface PriorityBadgeProps {
  priority: TaskPriority;
}

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  Low: 'bg-emerald-50/95 text-emerald-600 ring-1 ring-emerald-200/70 ring-inset',
  Medium:
    'bg-tf-lavender-light text-tf-lavender-deep ring-1 ring-tf-lavender/40 ring-inset',
  High: 'bg-tf-peach-light text-tf-coral-dark ring-1 ring-tf-coral/35 ring-inset',
};

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  return (
    <span
      className={`inline-flex min-w-[64px] items-center justify-center rounded-full px-3 py-1 text-xs font-semibold ${PRIORITY_STYLES[priority]}`}
    >
      {priority}
    </span>
  );
}

interface StatusBadgeProps {
  status: TaskStatus;
  overdue?: boolean;
}

const STATUS_STYLES: Record<TaskStatus, string> = {
  todo: 'bg-white text-neutral-700 ring-1 ring-neutral-200/90 ring-inset',
  in_progress:
    'bg-tf-peach-light/85 text-tf-coral-dark ring-1 ring-tf-coral/25 ring-inset',
  on_review:
    'bg-tf-lavender-light/90 text-tf-lavender-deep ring-1 ring-tf-lavender/35 ring-inset',
  completed:
    'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80 ring-inset',
};

export function StatusBadge({ status, overdue = false }: StatusBadgeProps) {
  if (overdue && status !== 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 ring-1 ring-rose-200 ring-inset">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-rose-500"
        />
        Overdue
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap ${STATUS_STYLES[status]}`}
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'completed'
            ? 'bg-emerald-500'
            : status === 'in_progress'
              ? 'bg-tf-coral'
              : status === 'on_review'
                ? 'bg-tf-lavender'
                : 'bg-neutral-400'
        }`}
      />
      {TASK_STATUS_META[status].label}
    </span>
  );
}
