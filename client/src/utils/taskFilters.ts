import {
  DashboardStats,
  Task,
  TaskPriorityFilter,
  TaskSortOption,
  TaskStatusFilter,
} from '../types/task';
import { getLocalTodayIso, isTaskOverdue } from './date';

export function computeDashboardStats(
  tasks: Task[],
  todayIso: string = getLocalTodayIso()
): DashboardStats {
  const total = tasks.length;
  let completed = 0;
  let overdue = 0;
  let highPriorityActive = 0;

  for (const task of tasks) {
    if (task.completed) {
      completed += 1;
    } else {
      if (isTaskOverdue(task.dueDate, task.completed, todayIso)) {
        overdue += 1;
      }
      if (task.priority === 'High') {
        highPriorityActive += 1;
      }
    }
  }

  const active = total - completed;
  const completionPercentage =
    total === 0 ? 0 : Math.round((completed / total) * 100);

  return {
    total,
    active,
    completed,
    overdue,
    highPriorityActive,
    completionPercentage,
  };
}

export interface FilterTasksOptions {
  searchQuery: string;
  statusFilter: TaskStatusFilter;
  priorityFilter: TaskPriorityFilter;
  overdueOnly: boolean;
  sortBy: TaskSortOption;
  todayIso?: string;
}

export function filterAndSortTasks(
  tasks: Task[],
  options: FilterTasksOptions
): Task[] {
  const todayIso = options.todayIso ?? getLocalTodayIso();
  const normalizedQuery = options.searchQuery.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (options.statusFilter === 'active' && task.completed) {
      return false;
    }
    if (options.statusFilter === 'completed' && !task.completed) {
      return false;
    }
    if (
      options.priorityFilter !== 'All' &&
      task.priority !== options.priorityFilter
    ) {
      return false;
    }
    if (
      options.overdueOnly &&
      !isTaskOverdue(task.dueDate, task.completed, todayIso)
    ) {
      return false;
    }
    if (normalizedQuery !== '') {
      const matchesTitle = task.title.toLowerCase().includes(normalizedQuery);
      const matchesDesc = task.description
        .toLowerCase()
        .includes(normalizedQuery);
      if (!matchesTitle && !matchesDesc) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (options.sortBy === 'oldest') {
      const timeDiff =
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return timeDiff !== 0 ? timeDiff : a.id - b.id;
    }

    if (options.sortBy === 'dueDate') {
      if (!a.dueDate && !b.dueDate) {
        return b.id - a.id;
      }
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      const dateCompare = a.dueDate.localeCompare(b.dueDate);
      return dateCompare !== 0 ? dateCompare : b.id - a.id;
    }

    // Default: newest first
    const timeDiff =
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return timeDiff !== 0 ? timeDiff : b.id - a.id;
  });
}
