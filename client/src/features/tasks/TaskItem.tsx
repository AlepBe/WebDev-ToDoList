import { memo, useEffect, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  Calendar,
  Check,
  MoreHorizontal,
  Pencil,
  Trash2,
} from 'lucide-react';
import {
  CategoryBadge,
  PriorityBadge,
  StatusBadge,
} from '../../components/ui/Badge';
import {
  resolveTaskCategory,
  resolveTaskStatus,
  TASK_STATUS_META,
  Task,
  TaskStatus,
} from '../../types/task';
import { formatDueDate, isTaskOverdue } from '../../utils/date';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (task: Task) => void;
  onChangeStatus: (task: Task, nextStatus: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const ALL_STATUSES: TaskStatus[] = [
  'todo',
  'in_progress',
  'on_review',
  'completed',
];

export const TaskItem = memo(function TaskItem({
  task,
  onToggleComplete,
  onChangeStatus,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const status = resolveTaskStatus(task);
  const category = resolveTaskCategory(task);
  const overdue = isTaskOverdue(task.dueDate, task.completed);

  return (
    <article
      aria-label={task.title}
      className={`group relative rounded-2xl px-3 py-3.5 transition-colors hover:bg-white/75 lg:grid lg:grid-cols-[minmax(165px,1.2fr)_minmax(180px,1.55fr)_116px_96px_80px_112px_94px] lg:items-center lg:gap-4 lg:rounded-none lg:px-5 lg:py-3.5 ${
        task.completed ? 'opacity-80' : ''
      }`}
    >
      {/* Column 1: Checkbox + Task Name */}
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative flex h-[18px] w-[18px] shrink-0 items-center justify-center">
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
            className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-tf-coral peer-focus-visible:ring-offset-2 ${
              task.completed
                ? 'border-tf-coral bg-tf-coral text-white'
                : 'border-neutral-300 bg-white group-hover:border-tf-coral'
            }`}
          >
            <Check
              className={`h-3 w-3 stroke-[2.75] transition-opacity ${
                task.completed ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </span>
        </div>

        <h3
          className={`truncate text-sm font-medium ${
            task.completed
              ? 'text-neutral-400 line-through decoration-neutral-300'
              : 'text-black'
          }`}
          title={task.title}
        >
          {task.title}
        </h3>
      </div>

      {/* Column 2: Description */}
      <div className="mt-1.5 pl-7 lg:mt-0 lg:min-w-0 lg:pl-0">
        <p
          className={`line-clamp-2 text-[13px] leading-snug break-words ${
            task.completed ? 'text-neutral-400' : 'text-neutral-600'
          }`}
        >
          {task.description || 'No description provided'}
        </p>
      </div>

      {/* Responsive Meta + Actions Row (Mobile flex -> Desktop Grid Columns 3..7 via lg:contents) */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-2.5 pl-7 lg:mt-0 lg:contents lg:border-0 lg:pt-0 lg:pl-0">
        {/* Column 3: Deadline */}
        <div className="min-w-0">
          <span
            className={`inline-flex items-center gap-1.5 text-[13px] tabular-nums ${
              overdue
                ? 'font-semibold text-rose-600'
                : task.dueDate
                  ? 'font-medium text-neutral-700'
                  : 'text-neutral-400'
            }`}
          >
            <Calendar
              className="h-3.5 w-3.5 shrink-0 opacity-60 lg:hidden"
              aria-hidden="true"
            />
            <span>{task.dueDate ? formatDueDate(task.dueDate) : 'No date'}</span>
          </span>
        </div>

        {/* Column 4: Category */}
        <div className="shrink-0">
          <CategoryBadge category={category} />
        </div>

        {/* Column 5: Priority */}
        <div className="shrink-0">
          <PriorityBadge priority={task.priority} />
        </div>

        {/* Column 6: Status */}
        <div className="shrink-0">
          <StatusBadge status={status} overdue={overdue} />
        </div>

        {/* Column 7: Action Controls & Contextual Menu */}
        <div
          className="relative ml-auto flex items-center justify-end gap-1 lg:ml-0"
          ref={menuRef}
        >
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
            title="Edit task"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-tf-lavender-light hover:text-tf-lavender-deep focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden"
          >
            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task)}
            aria-label={`Delete "${task.title}"`}
            title="Delete task"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-hidden"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={`More actions for "${task.title}"`}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            title="More actions"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-black transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden"
          >
            <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              className="tf-animate-in absolute top-8 right-0 z-30 w-44 rounded-2xl border border-white/80 bg-white/95 p-1.5 shadow-[0_18px_40px_-12px_rgba(24,18,43,0.2)] backdrop-blur-xl"
            >
              <p className="px-2.5 py-1 text-[11px] font-medium text-neutral-400">
                Move status
              </p>
              {ALL_STATUSES.map((nextStatus) => {
                const isCurrent = status === nextStatus;
                return (
                  <button
                    key={nextStatus}
                    type="button"
                    role="menuitem"
                    disabled={isCurrent}
                    onClick={() => {
                      onChangeStatus(task, nextStatus);
                      setMenuOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                      isCurrent
                        ? 'cursor-default bg-tf-peach-light/60 text-tf-coral-dark'
                        : 'text-neutral-700 hover:bg-tf-peach-light hover:text-black'
                    }`}
                  >
                    <ArrowRightLeft
                      className="h-3 w-3 opacity-60"
                      aria-hidden="true"
                    />
                    <span>{TASK_STATUS_META[nextStatus].label}</span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
});
