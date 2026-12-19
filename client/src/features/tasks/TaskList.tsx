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
        className="space-y-3"
      >
        <p className="sr-only">Loading tasks...</p>
        {[1, 2, 3].map((placeholder) => (
          <div
            key={placeholder}
            className="animate-pulse rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-start gap-3.5">
              <div className="h-5 w-5 rounded-md bg-slate-200" />
              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="h-4 w-1/3 rounded bg-slate-200" />
                  <div className="flex gap-2">
                    <div className="h-5 w-16 rounded-full bg-slate-200" />
                    <div className="h-5 w-16 rounded-full bg-slate-200" />
                  </div>
                </div>
                <div className="h-3 w-2/3 rounded bg-slate-100" />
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
      <div
        role="alert"
        className="rounded-xl border border-rose-200 bg-white p-8 text-center shadow-xs"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          Unable to load tasks
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
          {error}
        </p>
        <div className="mt-5 flex justify-center">
          <Button
            variant="primary"
            onClick={onRetry}
            leftIcon={<RefreshCw className="h-4 w-4" />}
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
      <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center shadow-2xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
          <ClipboardList className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          No tasks yet
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">
          Get started by creating your first task. Set priorities and due dates
          to stay organized.
        </p>
        <div className="mt-6 flex justify-center">
          <Button
            variant="primary"
            onClick={onOpenAddModal}
            leftIcon={<Plus className="h-4 w-4" />}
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
      <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center shadow-2xs">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          <SearchX className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          No matching tasks found
        </h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm text-slate-500">
          No tasks match your current search or filter criteria. Try adjusting
          your keywords or resetting filters.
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
    <section aria-label="Task list" className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <p className="text-xs font-medium text-slate-500">
          Showing <span className="font-semibold text-slate-700">{tasks.length}</span>{' '}
          of <span className="font-semibold text-slate-700">{totalCount}</span>{' '}
          {totalCount === 1 ? 'task' : 'tasks'}
        </p>
      </div>

      <div className="space-y-3">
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
    </section>
  );
}
