import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Plus,
  RefreshCw,
  SearchX,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import {
  resolveTaskStatus,
  TASK_STATUS_META,
  Task,
  TaskStatus,
  WorkspaceDisplayMode,
} from '../../types/task';
import { TaskBoardView } from './TaskBoardView';
import { TaskItem } from './TaskItem';
import { TaskTimelineView } from './TaskTimelineView';

interface TaskListProps {
  tasks: Task[];
  totalCount: number;
  displayMode: WorkspaceDisplayMode;
  collapsedGroups: Record<TaskStatus, boolean>;
  onToggleGroup: (status: TaskStatus) => void;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpenAddModal: () => void;
  onOpenAddWithStatus: (status: TaskStatus) => void;
  onResetFilters: () => void;
  onToggleComplete: (task: Task) => void;
  onChangeStatus: (task: Task, nextStatus: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const GROUP_ORDER: TaskStatus[] = [
  'todo',
  'in_progress',
  'on_review',
  'completed',
];

export function TaskList({
  tasks,
  totalCount,
  displayMode,
  collapsedGroups,
  onToggleGroup,
  isLoading,
  error,
  onRetry,
  onOpenAddModal,
  onOpenAddWithStatus,
  onResetFilters,
  onToggleComplete,
  onChangeStatus,
  onEdit,
  onDelete,
}: TaskListProps) {
  // 1. Loading State
  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Loading tasks"
        className="space-y-4"
      >
        <p className="sr-only">Loading tasks…</p>
        {[1, 2].map((group) => (
          <div
            key={group}
            className="tf-glass-card animate-pulse rounded-[24px] border border-white/80 p-5"
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="h-8 w-32 rounded-full bg-white/90" />
              <div className="h-8 w-8 rounded-full bg-white/90" />
            </div>
            <div className="space-y-3">
              {[1, 2].map((row) => (
                <div
                  key={row}
                  className="h-12 w-full rounded-xl bg-white/60"
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  // 2. API Error State
  if (error) {
    return (
      <div
        role="alert"
        className="tf-glass-card rounded-[26px] border border-white/80 px-6 py-14 text-center shadow-[0_12px_32px_-14px_rgba(31,20,56,0.08)]"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-tf-peach-light text-tf-coral">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-black">
          Unable to load tasks
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-600">
          {error}
        </p>
        <div className="mt-6 flex justify-center">
          <Button
            variant="primary"
            onClick={onRetry}
            leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  // 3. Empty Task List State (Zero tasks in SQLite database)
  if (totalCount === 0) {
    return (
      <div className="tf-glass-card rounded-[26px] border border-white/80 px-6 py-16 text-center shadow-[0_12px_32px_-14px_rgba(31,20,56,0.08)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-tf-peach-light text-tf-coral">
          <ClipboardList className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-black">No tasks yet</h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-neutral-600">
          Start organizing your project by creating your first task with a
          category, deadline, and priority.
        </p>
        <div className="mt-6 flex justify-center">
          <Button
            variant="coral"
            onClick={onOpenAddModal}
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
          >
            Create First Task
          </Button>
        </div>
      </div>
    );
  }

  // 4. No Search / Filter Results State
  if (tasks.length === 0) {
    return (
      <div className="tf-glass-card rounded-[26px] border border-white/80 px-6 py-14 text-center shadow-[0_12px_32px_-14px_rgba(31,20,56,0.08)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-tf-lavender-light text-tf-lavender-deep">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-black">
          No matching tasks found
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-neutral-600">
          No tasks match your current search or filter criteria. Clear filters
          to view all project tasks.
        </p>
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" onClick={onResetFilters}>
            Clear Search & Filters
          </Button>
        </div>
      </div>
    );
  }

  // 5A. Board View
  if (displayMode === 'board') {
    return (
      <TaskBoardView
        tasks={tasks}
        onToggleComplete={onToggleComplete}
        onChangeStatus={onChangeStatus}
        onEdit={onEdit}
        onDelete={onDelete}
        onOpenAddWithStatus={onOpenAddWithStatus}
      />
    );
  }

  // 5B. Timeline View
  if (displayMode === 'timeline') {
    return (
      <TaskTimelineView
        tasks={tasks}
        onToggleComplete={onToggleComplete}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    );
  }

  // 5C. Grouped Collapsible List View (Primary Reference Layout)
  return (
    <div aria-label="Task list" className="tf-animate-in space-y-4">
      {GROUP_ORDER.map((groupStatus) => {
        const groupTasks = tasks.filter(
          (task) => resolveTaskStatus(task) === groupStatus
        );
        const isCollapsed = collapsedGroups[groupStatus];
        const groupLabel = TASK_STATUS_META[groupStatus].label;

        return (
          <section
            key={groupStatus}
            aria-label={`${groupLabel} tasks`}
            className="tf-glass-card overflow-visible rounded-[24px] border border-white/80 shadow-[0_12px_34px_-14px_rgba(31,20,56,0.07)]"
          >
            {/* Group Header Pill Bar */}
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 sm:px-5">
              <button
                type="button"
                onClick={() => onToggleGroup(groupStatus)}
                aria-expanded={!isCollapsed}
                className="group flex cursor-pointer items-center gap-2.5 rounded-full focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full text-neutral-600 transition-colors group-hover:bg-white/80 group-hover:text-black">
                  {isCollapsed ? (
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>

                <span className="inline-flex items-center gap-2.5 rounded-full bg-white px-4 py-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
                  <span className="text-[15px] font-semibold tracking-tight text-black">
                    {groupLabel}
                  </span>
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-tf-coral px-1.5 text-[11px] font-semibold text-white tabular-nums">
                    {groupTasks.length}
                  </span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAddWithStatus(groupStatus)}
                aria-label={`Add task to ${groupLabel}`}
                title={`Add task to ${groupLabel}`}
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white text-black shadow-[0_2px_10px_rgba(0,0,0,0.05)] transition-colors hover:bg-tf-peach-light hover:text-tf-coral focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Collapsible Table Body */}
            {!isCollapsed ? (
              <div className="pb-2">
                {groupTasks.length === 0 ? (
                  <div className="flex items-center justify-between border-t border-black/5 px-5 py-4 text-xs text-neutral-400">
                    <span>No tasks in {groupLabel}.</span>
                    <button
                      type="button"
                      onClick={() => onOpenAddWithStatus(groupStatus)}
                      className="cursor-pointer font-medium text-tf-coral transition-colors hover:text-tf-coral-dark"
                    >
                      + Add task
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Desktop Table Column Headers */}
                    <div className="hidden px-5 pt-1 pb-2 text-xs font-medium text-neutral-400 lg:grid lg:grid-cols-[minmax(165px,1.2fr)_minmax(180px,1.55fr)_116px_96px_80px_112px_94px] lg:items-center lg:gap-4">
                      <span>Task name</span>
                      <span>Description</span>
                      <span>Deadline</span>
                      <span>Category</span>
                      <span>Priority</span>
                      <span>Status</span>
                      <span className="text-right">Actions</span>
                    </div>

                    <div className="divide-y divide-black/[0.04] px-2 lg:px-0">
                      {groupTasks.map((task) => (
                        <TaskItem
                          key={task.id}
                          task={task}
                          onToggleComplete={onToggleComplete}
                          onChangeStatus={onChangeStatus}
                          onEdit={onEdit}
                          onDelete={onDelete}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}
