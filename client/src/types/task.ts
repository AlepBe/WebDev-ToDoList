export type TaskPriority = 'Low' | 'Medium' | 'High';

export type TaskStatus = 'todo' | 'in_progress' | 'on_review' | 'completed';

export type TaskStatusFilter = 'all' | 'active' | 'completed';

export type TaskPriorityFilter = 'All' | TaskPriority;

export type TaskSortOption = 'newest' | 'oldest' | 'dueDate';

export type WorkspaceDisplayMode = 'board' | 'list' | 'timeline';

export type SidebarNavKey =
  | 'home'
  | 'notifications'
  | 'messages'
  | 'calendar'
  | 'tasks'
  | 'more';

export const TASK_CATEGORIES = [
  'Design',
  'Frontend',
  'Backend',
  'Research',
  'General',
] as const;

export const TASK_STATUS_META: Record<
  TaskStatus,
  { label: string; shortLabel: string }
> = {
  todo: { label: 'To Do', shortLabel: 'To Do' },
  in_progress: { label: 'In Progress', shortLabel: 'In Progress' },
  on_review: { label: 'On Review', shortLabel: 'On Review' },
  completed: { label: 'Completed', shortLabel: 'Completed' },
};

export interface Task {
  id: number;
  title: string;
  description: string;
  category?: string;
  priority: TaskPriority;
  status?: TaskStatus;
  dueDate: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  category?: string;
  priority: TaskPriority;
  status?: TaskStatus;
  dueDate?: string | null;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  category?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  dueDate?: string | null;
  completed?: boolean;
}

export interface DashboardStats {
  total: number;
  active: number;
  completed: number;
  overdue: number;
  todo: number;
  inProgress: number;
  onReview: number;
  completionPercentage: number;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

export function resolveTaskStatus(task: Task): TaskStatus {
  if (task.completed) return 'completed';
  if (
    task.status === 'todo' ||
    task.status === 'in_progress' ||
    task.status === 'on_review' ||
    task.status === 'completed'
  ) {
    return task.status;
  }
  return 'todo';
}

export function resolveTaskCategory(task: Task): string {
  return task.category && task.category.trim() !== ''
    ? task.category
    : 'General';
}
