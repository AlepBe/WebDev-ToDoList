import { AlertCircle, Calendar, Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { PriorityBadge, StatusBadge } from '../../components/ui/Badge';
import { Task, TaskPriority } from '../../types/task';
import {
  formatDueDate,
  formatRelativeSchedule,
  formatTaskCode,
  isTaskOverdue,
} from '../../utils/date';

interface TaskBoardViewProps {
  tasks: Task[];
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onOpenAddWithPriority: (priority: TaskPriority) => void;
}

const BOARD_COLUMNS: Array<{
  priority: TaskPriority;
  heading: string;
  topRuleClass: string;
}> = [
  {
    priority: 'High',
    heading: 'High Priority',
    topRuleClass: 'bg-rose-600',
  },
  {
    priority: 'Medium',
    heading: 'Medium Priority',
    topRuleClass: 'bg-amber-500',
  },
  {
    priority: 'Low',
    heading: 'Low Priority',
    topRuleClass: 'bg-sky-600',
  },
];

export function TaskBoardView({
  tasks,
  onToggleComplete,
  onEdit,
  onDelete,
  onOpenAddWithPriority,
}: TaskBoardViewProps) {
  return (
    <div
      aria-label="Task priority board"
      className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-3 lg:divide-x lg:divide-y-0"
    >
      {BOARD_COLUMNS.map((column) => {
        const columnTasks = tasks.filter((t) => t.priority === column.priority);

        return (
          <div key={column.priority} className="flex flex-col bg-slate-50/40">
            {/* Column Header with Structural Top Rule */}
            <div className="relative flex items-center justify-between border-b border-slate-200/90 bg-white px-4 py-3">
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-[2.5px] ${column.topRuleClass}`}
              />
              <div className="flex items-center gap-2">
                <PriorityBadge priority={column.priority} />
                <span className="font-mono-data rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                  {columnTasks.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => onOpenAddWithPriority(column.priority)}
                aria-label={`Add ${column.priority} priority task`}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:outline-hidden"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Column Cards */}
            <div className="bg-structural-grid flex-1 space-y-2.5 p-3">
              {columnTasks.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 bg-white/80 px-3 py-8 text-center">
                  <p className="text-xs font-medium text-slate-400">
                    No {column.priority.toLowerCase()} priority tasks
                  </p>
                </div>
              ) : (
                columnTasks.map((task) => {
                  const overdue = isTaskOverdue(task.dueDate, task.completed);
                  const relative = formatRelativeSchedule(
                    task.dueDate,
                    task.completed
                  );

                  return (
                    <article
                      key={task.id}
                      aria-label={task.title}
                      className={`group relative rounded-lg border p-3.5 shadow-2xs transition-colors ${
                        task.completed
                          ? 'border-slate-200/80 bg-slate-50/90'
                          : overdue
                            ? 'border-rose-300 bg-white'
                            : 'border-slate-200/95 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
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
                              className={`flex h-[18px] w-[18px] items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-600 peer-focus-visible:ring-offset-1 ${
                                task.completed
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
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
                          <span className="font-mono-data text-[11px] font-medium text-slate-400">
                            {formatTaskCode(task.id)}
                          </span>
                        </div>

                        <StatusBadge
                          completed={task.completed}
                          overdue={overdue}
                        />
                      </div>

                      <h3
                        className={`mt-2 text-[13.5px] leading-snug font-semibold break-words ${
                          task.completed
                            ? 'text-slate-400 line-through'
                            : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </h3>

                      {task.description ? (
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed break-words text-slate-500">
                          {task.description}
                        </p>
                      ) : null}

                      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                        <span
                          className={`font-mono-data inline-flex items-center gap-1 text-[11px] font-medium ${
                            overdue ? 'text-rose-700' : 'text-slate-500'
                          }`}
                        >
                          {overdue ? (
                            <AlertCircle
                              className="h-3 w-3 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Calendar
                              className="h-3 w-3 shrink-0 text-slate-400"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {task.dueDate
                              ? `${formatDueDate(task.dueDate)}${relative ? ` (${relative})` : ''}`
                              : 'Unscheduled'}
                          </span>
                        </span>

                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => onEdit(task)}
                            aria-label={`Edit "${task.title}"`}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-indigo-700 focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:outline-hidden"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(task)}
                            aria-label={`Delete "${task.title}"`}
                            className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-700 focus-visible:ring-2 focus-visible:ring-rose-600 focus-visible:outline-hidden"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
