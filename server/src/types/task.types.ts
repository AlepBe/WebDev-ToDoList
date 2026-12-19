export type TaskPriority = 'Low' | 'Medium' | 'High';

export type TaskStatus = 'todo' | 'in_progress' | 'on_review' | 'completed';

export interface Task {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskRow {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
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
  status?: 'all' | 'active' | 'completed' | TaskStatus;
  priority?: TaskPriority;
  category?: string;
  search?: string;
  sort?: 'newest' | 'oldest' | 'dueDate';
}
