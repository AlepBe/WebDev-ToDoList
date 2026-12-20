import { Router } from 'express';
import { taskController } from '../controllers/task.controller';
import { validateRequest } from '../middleware/validateRequest';
import {
  createTaskSchema,
  taskIdParamSchema,
  taskQuerySchema,
  updateTaskSchema,
} from '../schemas/task.schema';

const taskRouter = Router();

taskRouter.get(
  '/',
  validateRequest({ query: taskQuerySchema }),
  taskController.getAll
);

taskRouter.delete('/completed', taskController.clearCompleted);

taskRouter.get(
  '/:id',
  validateRequest({ params: taskIdParamSchema }),
  taskController.getById
);

taskRouter.post(
  '/',
  validateRequest({ body: createTaskSchema }),
  taskController.create
);

taskRouter.patch(
  '/:id',
  validateRequest({ params: taskIdParamSchema, body: updateTaskSchema }),
  taskController.update
);

taskRouter.delete(
  '/:id',
  validateRequest({ params: taskIdParamSchema }),
  taskController.remove
);

export default taskRouter;
