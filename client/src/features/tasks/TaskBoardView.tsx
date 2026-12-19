import { Calendar, Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { CategoryBadge, PriorityBadge } from '../../components/ui/Badge';
import {
  resolveTaskCategory,
  resolveTaskStatus,
  TASK_STATUS_META,
  Task,
  TaskStatus,
} from '../../types/task';
import { formatDueDate, isTaskOverdue } from '../../utils/date';

interface TaskBoardViewProps {
  tasks: Task[];
  onToggleComplete: (task: Task) => void;
  onChangeStatus: (task: Task, nextStatus: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onOpenAddWithStatus: (status: TaskStatus) => void;
}

const BOARD_STATUSES: TaskStatus[] = [
  'todo',
  'in_progress',
  'on_review',
  'completed',
];

export function TaskBoardView({
  tasks,
  onToggleComplete,
  onChangeStatus,
  onEdit,
  onDelete,
  onOpenAddWithStatus,
}: TaskBoardViewProps) {
  return (
    <div
      aria-label="Task board view"
      className="tf-animate-in grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4"
    >
      {BOARD_STATUSES.map((columnStatus) => {
        const columnTasks = tasks.filter(
          (t) => resolveTaskStatus(t) === columnStatus
        );
        const label = TASK_STATUS_META[columnStatus].label;

        return (
          <section
            key={columnStatus}
            aria-label={`${label} column`}
            className="tf-glass-card flex flex-col rounded-[24px] border border-white/80 p-3.5 shadow-[0_12px_32px_-14px_rgba(31,20,56,0.08)]"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between gap-2 pb-3">
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
                <span className="text-sm font-semibold text-black">{label}</span>
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-tf-coral px-1.5 text-[11px] font-semibold text-white tabular-nums">
                  {columnTasks.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onOpenAddWithStatus(columnStatus)}
                aria-label={`Add task to ${label}`}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white text-black shadow-2xs transition-colors hover:bg-tf-peach-light hover:text-tf-coral focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Cards */}
            <div className="flex flex-1 flex-col gap-3">
              {columnTasks.length === 0 ? (
                <div className="flex flex-1 items-center justify-center rounded-2xl border border-dashed border-black/10 bg-white/40 px-4 py-8 text-center">
                  <p className="text-xs font-medium text-neutral-400">
                    No tasks in {label}
                  </p>
                </div>
              ) : (
                columnTasks.map((task) => {
                  const overdue = isTaskOverdue(task.dueDate, task.completed);
                  const category = resolveTaskCategory(task);

                  return (
                    <article
                      key={task.id}
                      aria-label={task.title}
                      className="rounded-[18px] border border-white bg-white/95 p-3.5 shadow-[0_6px_20px_-8px_rgba(31,20,56,0.08)] transition-colors hover:bg-white"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <CategoryBadge category={category} />
                        <PriorityBadge priority={task.priority} />
                      </div>

                      <div className="mt-3 flex items-start gap-2.5">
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
                            className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-tf-coral ${
                              task.completed
                                ? 'border-tf-coral bg-tf-coral text-white'
                                : 'border-neutral-300 bg-white hover:border-tf-coral'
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
                          className={`text-sm leading-snug font-semibold break-words ${
                            task.completed
                              ? 'text-neutral-400 line-through'
                              : 'text-black'
                          }`}
                        >
                          {task.title}
                        </h3>
                      </div>

                      {task.description ? (
                        <p className="mt-1.5 line-clamp-2 pl-7 text-xs leading-relaxed text-neutral-500">
                          {task.description}
                        </p>
                      ) : null}

                      <div className="mt-3.5 space-y-2.5 border-t border-neutral-100 pt-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs whitespace-nowrap tabular-nums ${
                            overdue
                              ? 'font-semibold text-rose-600'
                              : 'text-neutral-500'
                          }`}
                        >
                          <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {task.dueDate
                              ? formatDueDate(task.dueDate)
                              : 'No date'}
                          </span>
                        </span>

                        <div className="flex items-center justify-between gap-1.5">
                          <select
                            aria-label={`Change status for "${task.title}"`}
                            value={columnStatus}
                            onChange={(e) =>
                              onChangeStatus(task, e.target.value as TaskStatus)
                            }
                            className="cursor-pointer rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[11px] font-medium text-neutral-700 focus:border-tf-coral focus:outline-hidden"
                          >
                            {BOARD_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {TASK_STATUS_META[s].shortLabel}
                              </option>
                            ))}
                          </select>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEdit(task)}
                              aria-label={`Edit "${task.title}"`}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-tf-lavender-light hover:text-tf-lavender-deep"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDelete(task)}
                              aria-label={`Delete "${task.title}"`}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
