import { Calendar, Check, Clock, Pencil, Trash2 } from 'lucide-react';
import {
  CategoryBadge,
  PriorityBadge,
  StatusBadge,
} from '../../components/ui/Badge';
import {
  resolveTaskCategory,
  resolveTaskStatus,
  Task,
} from '../../types/task';
import {
  formatDueDate,
  formatRelativeSchedule,
  isTaskOverdue,
} from '../../utils/date';

interface TaskTimelineViewProps {
  tasks: Task[];
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskTimelineView({
  tasks,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskTimelineViewProps) {
  const overdueTasks = tasks
    .filter((t) => isTaskOverdue(t.dueDate, t.completed))
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''));

  const scheduledTasks = tasks
    .filter((t) => Boolean(t.dueDate) && !isTaskOverdue(t.dueDate, t.completed))
    .sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? ''));

  const unscheduledTasks = tasks.filter((t) => !t.dueDate);

  const buckets: Array<{
    id: string;
    title: string;
    accentDot: string;
    items: Task[];
  }> = [
    {
      id: 'overdue',
      title: 'Overdue Deadlines',
      accentDot: 'bg-rose-500',
      items: overdueTasks,
    },
    {
      id: 'scheduled',
      title: 'Scheduled Timeline',
      accentDot: 'bg-tf-coral',
      items: scheduledTasks,
    },
    {
      id: 'unscheduled',
      title: 'Unscheduled',
      accentDot: 'bg-tf-lavender',
      items: unscheduledTasks,
    },
  ].filter((bucket) => bucket.items.length > 0);

  return (
    <div aria-label="Task timeline view" className="tf-animate-in space-y-4">
      {buckets.map((bucket) => (
        <section
          key={bucket.id}
          className="tf-glass-card rounded-[24px] border border-white/80 p-5 shadow-[0_12px_32px_-14px_rgba(31,20,56,0.08)]"
        >
          <div className="mb-4 flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className={`h-2.5 w-2.5 rounded-full ${bucket.accentDot}`}
            />
            <h2 className="text-sm font-semibold text-black">{bucket.title}</h2>
            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-tf-coral px-1.5 text-[11px] font-semibold text-white tabular-nums">
              {bucket.items.length}
            </span>
          </div>

          <div className="relative space-y-3 border-l-2 border-white/90 pl-5">
            {bucket.items.map((task) => {
              const status = resolveTaskStatus(task);
              const category = resolveTaskCategory(task);
              const overdue = isTaskOverdue(task.dueDate, task.completed);
              const rel = formatRelativeSchedule(task.dueDate, task.completed);

              return (
                <article
                  key={task.id}
                  aria-label={task.title}
                  className="relative flex flex-col gap-3 rounded-[18px] border border-white bg-white/90 p-4 shadow-[0_4px_16px_-8px_rgba(31,20,56,0.08)] sm:flex-row sm:items-center sm:justify-between"
                >
                  {/* Timeline node dot */}
                  <span
                    aria-hidden="true"
                    className={`absolute top-6 -left-[27px] h-3 w-3 rounded-full border-2 border-white ${
                      task.completed
                        ? 'bg-emerald-500'
                        : overdue
                          ? 'bg-rose-500'
                          : 'bg-tf-coral'
                    }`}
                  />

                  <div className="flex min-w-0 items-start gap-3">
                    <div className="relative mt-0.5 flex h-[18px] w-[18px] shrink-0 items-center justify-center">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => onToggleComplete(task)}
                        aria-label={
                          task.completed
                            ? `Mark "${task.title}" as active`
                            : `Mark "${task.title}" as completed`
                        }
                        className="peer absolute inset-0 z-10 h-[18px] w-[18px] cursor-pointer opacity-0"
                      />
                      <span
                        aria-hidden="true"
                        className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors ${
                          task.completed
                            ? 'border-tf-coral bg-tf-coral text-white'
                            : 'border-neutral-300 bg-white'
                        }`}
                      >
                        <Check
                          className={`h-3 w-3 stroke-[2.75] transition-opacity ${
                            task.completed ? 'opacity-100' : 'opacity-0'
                          }`}
                        />
                      </span>
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums ${
                            overdue
                              ? 'bg-rose-50 text-rose-600'
                              : 'bg-tf-peach-light text-tf-coral-dark'
                          }`}
                        >
                          <Calendar className="h-3 w-3" aria-hidden="true" />
                          <span>
                            {task.dueDate
                              ? formatDueDate(task.dueDate)
                              : 'No deadline'}
                          </span>
                          {rel ? (
                            <span className="inline-flex items-center gap-0.5 opacity-80">
                              <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                              {rel}
                            </span>
                          ) : null}
                        </span>
                        <CategoryBadge category={category} />
                        <PriorityBadge priority={task.priority} />
                        <StatusBadge status={status} overdue={overdue} />
                      </div>

                      <h3
                        className={`mt-2 text-sm font-semibold ${
                          task.completed
                            ? 'text-neutral-400 line-through'
                            : 'text-black'
                        }`}
                      >
                        {task.title}
                      </h3>

                      {task.description ? (
                        <p className="mt-0.5 text-xs text-neutral-500">
                          {task.description}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onEdit(task)}
                      aria-label={`Edit "${task.title}"`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-neutral-100/80 text-neutral-600 transition-colors hover:bg-tf-lavender-light hover:text-tf-lavender-deep"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(task)}
                      aria-label={`Delete "${task.title}"`}
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-neutral-100/80 text-neutral-600 transition-colors hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
