import {
  AlertTriangle,
  ClipboardList,
  Plus,
  RefreshCw,
  SearchX,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Task, TaskPriority, WorkspaceDisplayMode } from '../../types/task';
import { TaskBoardView } from './TaskBoardView';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  totalCount: number;
  displayMode?: WorkspaceDisplayMode;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpenAddModal: () => void;
  onOpenAddWithPriority?: (priority: TaskPriority) => void;
  onResetFilters: () => void;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskList({
  tasks,
  totalCount,
  displayMode = 'ledger',
  isLoading,
  error,
  onRetry,
  onOpenAddModal,
  onOpenAddWithPriority,
  onResetFilters,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskListProps) {
  // 1. Loading State
  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Loading tasks"
        className="divide-y divide-slate-100"
      >
        <p className="sr-only">Loading tasks…</p>
        {[1, 2, 3].map((placeholder) => (
          <div key={placeholder} className="animate-pulse px-5 py-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 h-[18px] w-[18px] rounded-[5px] bg-slate-200" />
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between gap-4">
                  <div className="h-4 w-1/3 rounded bg-slate-200" />
                  <div className="flex gap-2">
                    <div className="h-5 w-16 rounded bg-slate-100" />
                    <div className="h-5 w-20 rounded bg-slate-100" />
                  </div>
                </div>
                <div className="h-3 w-1/2 rounded bg-slate-100" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // 2. API Error State
  if (error) {
    return (
      <div role="alert" className="bg-structural-grid px-6 py-14 text-center">
        <div className="mx-auto max-w-md rounded-xl border border-rose-200 bg-white p-6 shadow-2xs">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3.5 text-base font-semibold text-balance text-slate-900">
            Unable to load tasks
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-pretty text-slate-600">
            {error}
          </p>
          <div className="mt-5 flex justify-center">
            <Button
              variant="primary"
              size="sm"
              onClick={onRetry}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Empty Task List State (Zero tasks in database)
  if (totalCount === 0) {
    return (
      <div className="bg-structural-grid px-6 py-14 text-center">
        <div className="mx-auto max-w-md rounded-xl border border-slate-200/90 bg-white p-7 shadow-2xs">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-indigo-600">
            <ClipboardList className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3.5 text-base font-semibold text-balance text-slate-900">
            No tasks yet
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-pretty text-slate-500">
            Your SQLite task table is empty. Add your first deliverable with a
            priority level and optional target date.
          </p>
          <div className="mt-5 flex justify-center">
            <Button
              variant="primary"
              onClick={onOpenAddModal}
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            >
              Create First Task
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 4. No Search / Filter Results State
  if (tasks.length === 0) {
    return (
      <div className="bg-structural-grid px-6 py-14 text-center">
        <div className="mx-auto max-w-md rounded-xl border border-slate-200/90 bg-white p-6 shadow-2xs">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500">
            <SearchX className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="mt-3.5 text-base font-semibold text-balance text-slate-900">
            No matching tasks found
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-pretty text-slate-500">
            Zero tasks matched the active search query or filter parameters.
          </p>
          <div className="mt-5 flex justify-center">
            <Button variant="secondary" size="sm" onClick={onResetFilters}>
              Clear Search & Filters
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 5A. Structural 3-Column Board View
  if (displayMode === 'board') {
    return (
      <div>
        <div className="flex items-center justify-between border-b border-slate-200/90 bg-white px-4 py-2 text-xs text-slate-500 sm:px-5">
          <span>
            Showing{' '}
            <span className="font-mono-data font-semibold text-slate-800">
              {tasks.length}
            </span>{' '}
            of{' '}
            <span className="font-mono-data font-semibold text-slate-800">
              {totalCount}
            </span>{' '}
            {totalCount === 1 ? 'task' : 'tasks'} grouped by priority
          </span>
        </div>

        <TaskBoardView
          tasks={tasks}
          onToggleComplete={onToggleComplete}
          onEdit={onEdit}
          onDelete={onDelete}
          onOpenAddWithPriority={
            onOpenAddWithPriority ?? (() => onOpenAddModal())
          }
        />
      </div>
    );
  }

  // 5B. Structural 5-Column Ledger View
  return (
    <div aria-label="Task list">
      {/* Desktop Architectural Column Rail Header */}
      <div className="hidden border-b border-slate-200/90 bg-slate-50/90 px-5 py-2.5 text-xs font-semibold text-slate-500 md:grid md:grid-cols-[minmax(0,1fr)_110px_172px_112px_76px] md:items-center md:gap-4">
        <div className="flex items-center justify-between pr-2">
          <span>Task</span>
          <span className="font-mono-data text-[11px] font-normal text-slate-400">
            {tasks.length}/{totalCount} shown
          </span>
        </div>
        <span>Priority</span>
        <span>Schedule</span>
        <span>State</span>
        <span className="text-right">Actions</span>
      </div>

      {/* Mobile Count Strip */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-2 text-xs text-slate-500 md:hidden">
        <span>
          Showing{' '}
          <span className="font-mono-data font-semibold text-slate-800">
            {tasks.length}
          </span>{' '}
          of{' '}
          <span className="font-mono-data font-semibold text-slate-800">
            {totalCount}
          </span>{' '}
          {totalCount === 1 ? 'task' : 'tasks'}
        </span>
      </div>

      <div className="divide-y divide-slate-200/75">
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            onToggleComplete={onToggleComplete}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </div>
  );
}
