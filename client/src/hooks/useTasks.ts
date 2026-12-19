import { useCallback, useEffect, useState } from 'react';
import { taskApi } from '../services/taskApi';
import {
  CreateTaskPayload,
  TASK_STATUS_META,
  Task,
  TaskStatus,
  ToastType,
  UpdateTaskPayload,
} from '../types/task';

interface UseTasksOptions {
  onNotify?: (type: ToastType, title: string, description?: string) => void;
}

export function useTasks({ onNotify }: UseTasksOptions = {}) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const fetched = await taskApi.getTasks();
      setTasks(fetched);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load tasks';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const addTask = useCallback(
    async (payload: CreateTaskPayload): Promise<Task> => {
      try {
        const created = await taskApi.createTask(payload);
        setTasks((prev) => [created, ...prev]);
        onNotify?.('success', 'Task created', `“${created.title}” was added.`);
        return created;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to create task';
        onNotify?.('error', 'Could not create task', message);
        throw err;
      }
    },
    [onNotify]
  );

  const editTask = useCallback(
    async (id: number, payload: UpdateTaskPayload): Promise<Task> => {
      try {
        const updated = await taskApi.updateTask(id, payload);
        setTasks((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
        onNotify?.('success', 'Task updated', `“${updated.title}” was saved.`);
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to update task';
        onNotify?.('error', 'Could not update task', message);
        throw err;
      }
    },
    [onNotify]
  );

  const toggleTaskCompletion = useCallback(
    async (task: Task): Promise<Task> => {
      try {
        const updated = await taskApi.updateTask(task.id, {
          completed: !task.completed,
        });
        setTasks((prev) =>
          prev.map((item) => (item.id === task.id ? updated : item))
        );
        onNotify?.(
          'success',
          updated.completed ? 'Task completed' : 'Task reopened',
          `“${updated.title}” moved to ${updated.completed ? 'Completed' : 'To Do'}.`
        );
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to update task status';
        onNotify?.('error', 'Status update failed', message);
        throw err;
      }
    },
    [onNotify]
  );

  const changeTaskStatus = useCallback(
    async (task: Task, nextStatus: TaskStatus): Promise<Task> => {
      try {
        const updated = await taskApi.updateTask(task.id, {
          status: nextStatus,
        });
        setTasks((prev) =>
          prev.map((item) => (item.id === task.id ? updated : item))
        );
        onNotify?.(
          'success',
          'Status updated',
          `“${updated.title}” moved to ${TASK_STATUS_META[nextStatus].label}.`
        );
        return updated;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to update task status';
        onNotify?.('error', 'Status update failed', message);
        throw err;
      }
    },
    [onNotify]
  );

  const removeTask = useCallback(
    async (task: Task): Promise<void> => {
      try {
        await taskApi.deleteTask(task.id);
        setTasks((prev) => prev.filter((item) => item.id !== task.id));
        onNotify?.('success', 'Task deleted', `“${task.title}” was removed.`);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to delete task';
        onNotify?.('error', 'Could not delete task', message);
        throw err;
      }
    },
    [onNotify]
  );

  const clearCompleted = useCallback(async (): Promise<number> => {
    try {
      const { deletedCount } = await taskApi.clearCompletedTasks();
      setTasks((prev) => prev.filter((item) => !item.completed));
      onNotify?.(
        'success',
        'Completed tasks cleared',
        `Removed ${deletedCount} completed ${deletedCount === 1 ? 'task' : 'tasks'}.`
      );
      return deletedCount;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to clear completed tasks';
      onNotify?.('error', 'Action failed', message);
      throw err;
    }
  }, [onNotify]);

  return {
    tasks,
    isLoading,
    error,
    loadTasks,
    addTask,
    editTask,
    toggleTaskCompletion,
    changeTaskStatus,
    removeTask,
    clearCompleted,
  };
}
