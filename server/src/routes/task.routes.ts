import { Router } from 'express';
import { taskController } from '../controllers/task.controller';

const taskRouter = Router();

taskRouter.get('/', taskController.getAll);
taskRouter.delete('/completed', taskController.clearCompleted);
taskRouter.get('/:id', taskController.getById);
taskRouter.post('/', taskController.create);
taskRouter.patch('/:id', taskController.update);
taskRouter.delete('/:id', taskController.remove);

export default taskRouter;
