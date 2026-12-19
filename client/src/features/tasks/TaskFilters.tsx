import { RotateCcw } from 'lucide-react';
import {
  TASK_CATEGORIES,
  TaskPriorityFilter,
  TaskSortOption,
  TaskStatusFilter,
} from '../../types/task';

interface TaskFiltersProps {
  statusFilter: TaskStatusFilter;
  onStatusChange: (status: TaskStatusFilter) => void;
  priorityFilter: TaskPriorityFilter;
  onPriorityChange: (priority: TaskPriorityFilter) => void;
  categoryFilter: string;
  onCategoryChange: (category: string) => void;
  sortBy: TaskSortOption;
  onSortChange: (sort: TaskSortOption) => void;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  isExpanded: boolean;
}

const STATUS_OPTIONS: Array<{ value: TaskStatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
];

export function TaskFilters({
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  categoryFilter,
  onCategoryChange,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onResetFilters,
  isExpanded,
}: TaskFiltersProps) {
  return (
    <div
      role="region"
      aria-label="Filter and sort controls"
      className={`flex flex-wrap items-center justify-between gap-2.5 rounded-[20px] border border-white/80 px-4 py-2.5 shadow-[0_8px_24px_-12px_rgba(31,20,56,0.06)] transition-opacity ${
        isExpanded ? 'tf-glass-card tf-animate-in' : 'tf-glass-card'
      }`}
    >
      {/* Status Filter Pills */}
      <div
        role="group"
        aria-label="Filter by status"
        className="inline-flex items-center rounded-full bg-white/75 p-1 shadow-2xs"
      >
        {STATUS_OPTIONS.map((option) => {
          const active = statusFilter === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onStatusChange(option.value)}
              aria-pressed={active}
              className={`min-h-[30px] cursor-pointer rounded-full px-3.5 py-1 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden ${
                active
                  ? 'bg-tf-coral text-white shadow-2xs'
                  : 'text-neutral-600 hover:text-black'
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {/* Priority, Category & Sort Selects */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          name="priorityFilter"
          aria-label="Filter by priority"
          value={priorityFilter}
          onChange={(e) =>
            onPriorityChange(e.target.value as TaskPriorityFilter)
          }
          className="min-h-[36px] cursor-pointer rounded-full border border-white/80 bg-white/95 px-3.5 py-1.5 text-xs font-medium text-black shadow-2xs transition-colors hover:bg-white focus:border-tf-coral focus:ring-2 focus:ring-tf-coral/20 focus:outline-hidden"
        >
          <option value="All">All Priorities</option>
          <option value="High">High Priority</option>
          <option value="Medium">Medium Priority</option>
          <option value="Low">Low Priority</option>
        </select>

        {isExpanded ? (
          <select
            name="categoryFilter"
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="min-h-[36px] cursor-pointer rounded-full border border-white/80 bg-white/95 px-3.5 py-1.5 text-xs font-medium text-black shadow-2xs transition-colors hover:bg-white focus:border-tf-coral focus:ring-2 focus:ring-tf-coral/20 focus:outline-hidden"
          >
            <option value="All">All Categories</option>
            {TASK_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        ) : null}

        <select
          name="sortTasks"
          aria-label="Sort tasks"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value as TaskSortOption)}
          className="min-h-[36px] cursor-pointer rounded-full border border-white/80 bg-white/95 px-3.5 py-1.5 text-xs font-medium text-black shadow-2xs transition-colors hover:bg-white focus:border-tf-coral focus:ring-2 focus:ring-tf-coral/20 focus:outline-hidden"
        >
          <option value="newest">Sort: Newest</option>
          <option value="oldest">Sort: Oldest</option>
          <option value="dueDate">Sort: Deadline</option>
        </select>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full bg-tf-peach-light px-3.5 py-1.5 text-xs font-medium text-tf-coral-dark transition-colors hover:bg-tf-coral hover:text-white focus-visible:ring-2 focus-visible:ring-tf-coral focus-visible:outline-hidden"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        ) : null}
      </div>
    </div>
  );
}
