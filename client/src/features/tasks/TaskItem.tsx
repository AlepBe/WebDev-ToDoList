import { memo } from 'react';
import { AlertCircle, Calendar, Check, Pencil, Trash2 } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge';
import { Task } from '../../types/task';
import {
  formatDueDate,
  formatRelativeSchedule,
  formatTaskCode,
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
  const relativeSchedule = formatRelativeSchedule(task.dueDate, task.completed);
  const taskCode = formatTaskCode(task.id);

  return (
    <article
      aria-label={task.title}
      className={`group relative px-4 py-3.5 transition-colors sm:px-5 md:grid md:grid-cols-[minmax(0,1fr)_110px_172px_112px_76px] md:items-center md:gap-4 ${
        task.completed
          ? 'bg-slate-50/60 hover:bg-slate-100/60'
          : overdue
            ? 'bg-rose-50/20 hover:bg-rose-50/40'
            : 'bg-white hover:bg-slate-50/80'
      }`}
    >
      {/* Left Structural Accent Indicator */}
      {overdue ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[3px] bg-rose-600"
        />
      ) : !task.completed && task.priority === 'High' ? (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-[2px] bg-indigo-600/80"
        />
      ) : null}

      {/* Column 1: Checkbox + Reference ID + Task Title & Description */}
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
            className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-600 peer-focus-visible:ring-offset-2 ${
              task.completed
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : overdue
                  ? 'border-rose-300 bg-white group-hover:border-rose-500'
                  : 'border-slate-300 bg-white group-hover:border-indigo-600'
            }`}
          >
            <Check
              className={`h-3 w-3 stroke-[2.75] transition-opacity ${
                task.completed ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-mono-data shrink-0 text-[11px] font-medium text-slate-400">
              {taskCode}
            </span>
            <h3
              className={`text-sm leading-snug font-semibold break-words ${
                task.completed
                  ? 'text-slate-400 line-through decoration-slate-300'
                  : 'text-slate-900'
              }`}
            >
              {task.title}
            </h3>
          </div>

          {task.description ? (
            <p
              className={`mt-1 line-clamp-2 max-w-2xl text-xs leading-relaxed break-words ${
                task.completed ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              {task.description}
            </p>
          ) : null}
        </div>
      </div>

      {/* Responsive wrapper: single flex row on mobile (<md), dissolves into Grid Columns 2..5 on desktop (md:contents) */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 pl-7 md:mt-0 md:contents md:border-0 md:pt-0 md:pl-0">
        {/* Column 2: Priority */}
        <div className="shrink-0">
          <PriorityBadge priority={task.priority} />
        </div>

        {/* Column 3: Schedule & Relative Delta */}
        <div className="min-w-0">
          {task.dueDate ? (
            <div className="flex items-center gap-1.5 md:flex-col md:items-start md:gap-0.5">
              <span
                className={`font-mono-data inline-flex items-center gap-1.5 text-xs font-medium ${
                  overdue
                    ? 'text-rose-700'
                    : dueToday
                      ? 'text-amber-700'
                      : 'text-slate-700'
                }`}
              >
                {overdue ? (
                  <AlertCircle
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <Calendar
                    className="h-3.5 w-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                )}
                <span>{formatDueDate(task.dueDate)}</span>
              </span>
              {relativeSchedule ? (
                <span
                  className={`font-mono-data text-[11px] md:pl-5 ${
                    overdue
                      ? 'font-semibold text-rose-600'
                      : dueToday
                        ? 'font-medium text-amber-600'
                        : 'text-slate-400'
                  }`}
                >
                  {relativeSchedule}
                </span>
              ) : (
                <span className="font-mono-data hidden pl-5 text-[11px] text-slate-400 md:inline">
                  {formatTimestamp(task.updatedAt)}
                </span>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-0.5">
              <span className="text-xs text-slate-400">Unscheduled</span>
              <span className="font-mono-data hidden text-[11px] text-slate-400 md:inline">
                {formatTimestamp(task.updatedAt)}
              </span>
            </div>
          )}
        </div>

        {/* Column 4: Status */}
        <div className="shrink-0">
          <StatusBadge completed={task.completed} overdue={overdue} />
        </div>

        {/* Column 5: Actions */}
        <div className="ml-auto flex items-center justify-end gap-1 md:ml-0">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
            title="Edit task"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-slate-200/80 bg-white text-slate-500 transition-colors hover:border-indigo-200 hover:bg-indigo-50/70 hover:text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:outline-hidden md:border-transparent md:bg-transparent md:hover:border-slate-200 md:hover:bg-white"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Delete "${task.title}"`}
            title="Delete task"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-slate-200/80 bg-white text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:outline-hidden md:border-transparent md:bg-transparent"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
});
