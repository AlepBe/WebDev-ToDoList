export type TaskPriority = 'Low' | 'Medium' | 'High';

export type TaskStatusFilter = 'all' | 'active' | 'completed';

export type TaskPriorityFilter = 'All' | TaskPriority;

export type TaskSortOption = 'newest' | 'oldest' | 'dueDate';

export type WorkspaceDisplayMode = 'ledger' | 'board';

export type SidebarView =
  | 'all'
  | 'active'
  | 'completed'
  | 'high-priority'
  | 'overdue';

export interface Task {
  id: number;
  title: string;
  description: string;
  priority: TaskPriority;
  dueDate: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  priority: TaskPriority;
  dueDate?: string | null;
}

export interface UpdateTaskPayload {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  dueDate?: string | null;
  completed?: boolean;
}

export interface DashboardStats {
  total: number;
  active: number;
  completed: number;
  overdue: number;
  onTrackActive: number;
  highPriorityActive: number;
  mediumPriorityActive: number;
  lowPriorityActive: number;
  completionPercentage: number;
}

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}
