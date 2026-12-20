import { NextFunction, Request, Response } from 'express';
import { ValidatedRequestData } from '../middleware/validateRequest';
import { CreateTaskInput, UpdateTaskInput } from '../schemas/task.schema';
import { taskService } from '../services/task.service';
import { TaskQueryFilters } from '../types/task.types';

function getValidated(res: Response): ValidatedRequestData {
  return (res.locals.validated as ValidatedRequestData | undefined) ?? {};
}

export class TaskController {
  public getAll = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const filters =
        (getValidated(res).query as TaskQueryFilters | undefined) ??
        (req.query as TaskQueryFilters);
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
      const validatedParams = getValidated(res).params as
        | { id: number }
        | undefined;
      const id = validatedParams?.id ?? Number(req.params.id);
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
      const payload =
        (getValidated(res).body as CreateTaskInput | undefined) ??
        (req.body as CreateTaskInput);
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
      const validatedParams = getValidated(res).params as
        | { id: number }
        | undefined;
      const id = validatedParams?.id ?? Number(req.params.id);
      const payload =
        (getValidated(res).body as UpdateTaskInput | undefined) ??
        (req.body as UpdateTaskInput);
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
      const validatedParams = getValidated(res).params as
        | { id: number }
        | undefined;
      const id = validatedParams?.id ?? Number(req.params.id);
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
