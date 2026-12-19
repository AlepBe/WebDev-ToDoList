import { NextFunction, Request, Response } from 'express';
import {
  createTaskSchema,
  taskIdParamSchema,
  taskQuerySchema,
  updateTaskSchema,
} from '../schemas/task.schema';
import { taskService } from '../services/task.service';

export class TaskController {
  public getAll = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const filters = taskQuerySchema.parse(req.query);
      const { tasks, stats } = taskService.listTasks(filters);

      res.status(200).json({
        success: true,
        data: tasks,
        meta: stats,
      });
    } catch (error) {
      next(error);
    }
  };

  public getById = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { id } = taskIdParamSchema.parse(req.params);
      const task = taskService.getTaskById(id);

      res.status(200).json({
        success: true,
        data: task,
      });
    } catch (error) {
      next(error);
    }
  };

  public create = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const payload = createTaskSchema.parse(req.body);
      const createdTask = taskService.createTask(payload);

      res.status(201).json({
        success: true,
        message: 'Task created successfully',
        data: createdTask,
      });
    } catch (error) {
      next(error);
    }
  };

  public update = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { id } = taskIdParamSchema.parse(req.params);
      const payload = updateTaskSchema.parse(req.body);
      const updatedTask = taskService.updateTask(id, payload);

      res.status(200).json({
        success: true,
        message: 'Task updated successfully',
        data: updatedTask,
      });
    } catch (error) {
      next(error);
    }
  };

  public remove = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const { id } = taskIdParamSchema.parse(req.params);
      taskService.deleteTask(id);

      res.status(200).json({
        success: true,
        message: 'Task deleted successfully',
        data: { id },
      });
    } catch (error) {
      next(error);
    }
  };

  public clearCompleted = (
    _req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    try {
      const deletedCount = taskService.clearCompletedTasks();

      res.status(200).json({
        success: true,
        message: `Cleared ${deletedCount} completed task(s)`,
        data: { deletedCount },
      });
    } catch (error) {
      next(error);
    }
  };
}

export const taskController = new TaskController();
