import { RefObject } from 'react';
import { RotateCcw, Search, X } from 'lucide-react';
import {
  TaskPriorityFilter,
  TaskSortOption,
  TaskStatusFilter,
} from '../../types/task';

interface TaskFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef?: RefObject<HTMLInputElement | null>;
  statusFilter: TaskStatusFilter;
  onStatusChange: (status: TaskStatusFilter) => void;
  priorityFilter: TaskPriorityFilter;
  onPriorityChange: (priority: TaskPriorityFilter) => void;
  sortBy: TaskSortOption;
  onSortChange: (sort: TaskSortOption) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
}

const STATUS_OPTIONS: Array<{ value: TaskStatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export function TaskFilters({
  searchQuery,
  onSearchChange,
  searchInputRef,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onResetFilters,
}: TaskFiltersProps) {
  return (
    <div
      role="region"
      aria-label="Search and filter tasks"
      className="border-b border-slate-200/80 bg-slate-50/60 px-4 py-3.5 sm:px-5"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Compound Search Input with :focus-within */}
        <div className="group relative flex flex-1 items-center rounded-lg border border-slate-200/90 bg-white transition-colors focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/15">
          <Search
            className="pointer-events-none ml-3.5 h-4 w-4 shrink-0 text-slate-400 transition-colors group-focus-within:text-indigo-500"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            name="searchTasks"
            autoComplete="off"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks by title or description…"
            aria-label="Search tasks"
            className="min-h-[38px] w-full bg-transparent py-1.5 pr-9 pl-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-hidden"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="mr-2 cursor-pointer rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="pointer-events-none mr-3 hidden rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-sans text-[11px] font-medium text-slate-400 sm:inline-block"
            >
              /
            </kbd>
          )}
        </div>

        {/* Filter & Sort Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Segmented Status Tabs */}
          <div
            role="group"
            aria-label="Filter by status"
            className="inline-flex rounded-lg border border-slate-200/90 bg-slate-200/60 p-0.5"
          >
            {STATUS_OPTIONS.map((option) => {
              const active = statusFilter === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onStatusChange(option.value)}
                  aria-pressed={active}
                  className={`min-h-[32px] cursor-pointer rounded-md px-3 py-1 text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden ${
                    active
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {/* Priority Select */}
          <select
            name="priorityFilter"
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) =>
              onPriorityChange(e.target.value as TaskPriorityFilter)
            }
            className="min-h-[38px] cursor-pointer rounded-lg border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-hidden"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>

          {/* Sort Select */}
          <select
            name="sortTasks"
            aria-label="Sort tasks"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as TaskSortOption)}
            className="min-h-[38px] cursor-pointer rounded-lg border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/15 focus:outline-hidden"
          >
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
            <option value="dueDate">Sort: Due Date</option>
          </select>

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-hidden"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
