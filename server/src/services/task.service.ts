import { NotFoundError } from '../middleware/errorHandler';
import {
  TaskRepository,
  taskRepository as defaultRepository,
} from '../repositories/task.repository';
import { CreateTaskInput, UpdateTaskInput } from '../schemas/task.schema';
import { Task, TaskQueryFilters, TaskStats } from '../types/task.types';

export class TaskService {
  constructor(private readonly repository: TaskRepository = defaultRepository) {}

  public listTasks(filters: TaskQueryFilters = {}): {
    tasks: Task[];
    stats: TaskStats;
  } {
    const tasks = this.repository.findAll(filters);
    const stats = this.repository.getStats();
    return { tasks, stats };
  }

  public getTaskById(id: number): Task {
    const task = this.repository.findById(id);
    if (!task) {
      throw new NotFoundError(`Task with ID ${id} was not found`);
    }
    return task;
  }

  public createTask(input: CreateTaskInput): Task {
    return this.repository.create(input);
  }

  public updateTask(id: number, input: UpdateTaskInput): Task {
    const updated = this.repository.update(id, input);
    if (!updated) {
      throw new NotFoundError(`Task with ID ${id} was not found`);
    }
    return updated;
  }

  public deleteTask(id: number): void {
    const deleted = this.repository.delete(id);
    if (!deleted) {
      throw new NotFoundError(`Task with ID ${id} was not found`);
    }
  }

  public clearCompletedTasks(): number {
    return this.repository.deleteCompleted();
  }
}

export const taskService = new TaskService();
