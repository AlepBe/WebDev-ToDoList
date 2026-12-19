export type TaskPriority = 'Low' | 'Medium' | 'High';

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

export interface TaskRow {
  id: number;
  title: string;
  description: string;
  priority: TaskPriority;
  due_date: string | null;
  completed: number;
  created_at: string;
  updated_at: string;
}

export interface TaskStats {
  total: number;
  active: number;
  completed: number;
}

export interface TaskQueryFilters {
  status?: 'all' | 'active' | 'completed';
  priority?: TaskPriority;
  search?: string;
  sort?: 'newest' | 'oldest' | 'dueDate';
}
