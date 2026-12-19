import { Router } from 'express';
import healthRouter from './health.routes';
import taskRouter from './task.routes';

const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/tasks', taskRouter);

export default apiRouter;
