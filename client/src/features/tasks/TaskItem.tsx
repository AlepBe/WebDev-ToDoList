import { AlertCircle, Calendar, Clock, Pencil, Trash2 } from 'lucide-react';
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

export function TaskItem({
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
      className={`group rounded-xl border p-4 transition-all sm:p-5 ${
        task.completed
          ? 'border-slate-200/80 bg-slate-50/80'
          : overdue
            ? 'border-rose-200 bg-rose-50/25 shadow-xs hover:border-rose-300'
            : 'border-slate-200/90 bg-white shadow-xs hover:border-indigo-200 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Completion Checkbox */}
        <div className="pt-0.5">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => onToggleComplete(task)}
            aria-label={
              task.completed
                ? `Mark "${task.title}" as active`
                : `Mark "${task.title}" as completed`
            }
            className="h-5 w-5 cursor-pointer rounded-md border-slate-300 text-indigo-600 accent-indigo-600 transition focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          />
        </div>

        {/* Main Task Content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <h3
              className={`text-base font-semibold break-words ${
                task.completed
                  ? 'text-slate-400 line-through'
                  : 'text-slate-900'
              }`}
            >
              {task.title}
            </h3>

            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <PriorityBadge priority={task.priority} />
              <StatusBadge completed={task.completed} overdue={overdue} />
            </div>
          </div>

          {task.description && (
            <p
              className={`mt-1.5 text-sm leading-relaxed break-words whitespace-pre-line ${
                task.completed ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              {task.description}
            </p>
          )}

          {/* Metadata & Action Buttons */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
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
                      ? `Overdue · ${formatDueDate(task.dueDate)}`
                      : dueToday
                        ? `Due today · ${formatDueDate(task.dueDate)}`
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
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-700"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>

              <button
                type="button"
                onClick={() => onDelete(task)}
                aria-label={`Delete "${task.title}"`}
                className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-700"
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
}
