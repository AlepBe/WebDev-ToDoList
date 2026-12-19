import {
  AlertTriangle,
  ClipboardList,
  Plus,
  RefreshCw,
  SearchX,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Task } from '../../types/task';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  totalCount: number;
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpenAddModal: () => void;
  onResetFilters: () => void;
  onToggleComplete: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export function TaskList({
  tasks,
  totalCount,
  isLoading,
  error,
  onRetry,
  onOpenAddModal,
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
            <div className="flex items-start gap-3.5">
              <div className="mt-0.5 h-5 w-5 rounded-full bg-slate-200" />
              <div className="flex-1 space-y-2.5">
                <div className="flex items-center justify-between gap-4">
                  <div className="h-4 w-1/3 rounded bg-slate-200" />
                  <div className="flex gap-1.5">
                    <div className="h-5 w-14 rounded-md bg-slate-100" />
                    <div className="h-5 w-16 rounded-md bg-slate-100" />
                  </div>
                </div>
                <div className="h-3 w-3/5 rounded bg-slate-100" />
                <div className="h-3 w-1/4 rounded bg-slate-100" />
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
      <div role="alert" className="px-6 py-12 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 ring-1 ring-rose-600/15 ring-inset">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-balance text-slate-900">
          Unable to load tasks
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-pretty text-slate-600">
          {error}
        </p>
        <div className="mt-5 flex justify-center">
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

  // 3. Empty Task List State (Zero tasks in database)
  if (totalCount === 0) {
    return (
      <div className="px-6 py-14 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-600/15 ring-inset">
          <ClipboardList className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-balance text-slate-900">
          No tasks yet
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-pretty text-slate-500">
          Create your first task with a priority and optional due date to begin
          tracking progress.
        </p>
        <div className="mt-6 flex justify-center">
          <Button
            variant="primary"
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
      <div className="px-6 py-14 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500 ring-1 ring-slate-500/15 ring-inset">
          <SearchX className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-balance text-slate-900">
          No matching tasks found
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-pretty text-slate-500">
          No tasks match the active search keywords or filters. Reset filters to
          view all workspace tasks.
        </p>
        <div className="mt-5 flex justify-center">
          <Button variant="secondary" onClick={onResetFilters}>
            Clear Search & Filters
          </Button>
        </div>
      </div>
    );
  }

  // 5. Populated Task List
  return (
    <div aria-label="Task list">
      <div className="flex items-center justify-between border-b border-slate-100 bg-white px-4 py-2.5 sm:px-5">
        <p className="text-xs font-medium text-slate-500 tabular-nums">
          Showing{' '}
          <span className="font-semibold text-slate-800">{tasks.length}</span>{' '}
          of <span className="font-semibold text-slate-800">{totalCount}</span>{' '}
          {totalCount === 1 ? 'task' : 'tasks'}
        </p>
      </div>

      <div className="divide-y divide-slate-100">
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
