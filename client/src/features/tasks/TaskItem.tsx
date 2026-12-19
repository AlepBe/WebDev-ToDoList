import { memo } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Pencil,
  Trash2,
} from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge';
import { Task } from '../../types/task';
import {
  formatDueDate,
  formatTimestamp,
  isTaskDueToday,
  isTaskOverdue,
} from '../../utils/date';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export const TaskItem = memo(function TaskItem({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const overdue = isTaskOverdue(task.dueDate, task.completed);
  const dueToday = isTaskDueToday(task.dueDate, task.completed);

  return (
    <article
      aria-label={task.title}
      className={`group relative px-4 py-4 transition-colors sm:px-5 ${
        task.completed
          ? 'bg-slate-50/55 hover:bg-slate-50'
          : overdue
            ? 'bg-rose-50/25 hover:bg-rose-50/45'
            : 'bg-white hover:bg-slate-50/70'
      }`}
    >
      {/* Left semantic urgency accent bar */}
      {overdue ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1 bg-rose-500"
        />
      ) : !task.completed && task.priority === 'High' ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-0.5 bg-indigo-500/70"
        />
      ) : null}

      <div className="flex items-start gap-3.5">
        {/* Accessible Tactile Check Control */}
        <div className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => onToggleComplete(task)}
            aria-label={
              task.completed
                ? `Mark "${task.title}" as active`
                : `Mark "${task.title}" as completed`
            }
            className="peer absolute inset-0 z-10 h-5 w-5 cursor-pointer opacity-0"
          />
          <span
            aria-hidden="true"
            className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 peer-focus-visible:ring-offset-2 ${
              task.completed
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : overdue
                  ? 'border-rose-300 bg-white group-hover:border-rose-500'
                  : 'border-slate-300 bg-white group-hover:border-indigo-500'
            }`}
          >
            <Check
              className={`h-3 w-3 stroke-[2.75] transition-opacity ${
                task.completed ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </span>
        </div>

        {/* Main Task Content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <h3
              className={`text-[15px] leading-snug font-semibold break-words ${
                task.completed
                  ? 'text-slate-400 line-through decoration-slate-300'
                  : 'text-slate-900'
              }`}
            >
              {task.title}
            </h3>

            {/* Badges */}
            <div className="flex shrink-0 flex-wrap items-center gap-1.5">
              <PriorityBadge priority={task.priority} />
              <StatusBadge completed={task.completed} overdue={overdue} />
            </div>
          </div>

          {task.description ? (
            <p
              className={`mt-1 max-w-3xl text-sm leading-relaxed break-words whitespace-pre-line ${
                task.completed ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              {task.description}
            </p>
          ) : null}

          {/* Metadata & Action Controls */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums">
              {task.dueDate ? (
                <span
                  className={`inline-flex items-center gap-1.5 font-medium ${
                    overdue
                      ? 'text-rose-600'
                      : dueToday
                        ? 'text-amber-600'
                        : 'text-slate-500'
                  }`}
                >
                  {overdue ? (
                    <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {overdue
                      ? `Overdue (${formatDueDate(task.dueDate)})`
                      : dueToday
                        ? `Due today (${formatDueDate(task.dueDate)})`
                        : `Due ${formatDueDate(task.dueDate)}`}
                  </span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-slate-400">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>No due date</span>
                </span>
              )}

              <span className="inline-flex items-center gap-1 text-slate-400">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Updated {formatTimestamp(task.updatedAt)}</span>
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`Edit "${task.title}"`}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => onDelete(task)}
                aria-label={`Delete "${task.title}"`}
                className="inline-flex min-h-[32px] cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-hidden"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
});
