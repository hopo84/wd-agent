import { Router } from 'express';
import { uploadRouter } from './upload';
import { chartRouter } from './chart';
import { pptRouter } from './ppt';
import { schedulerRouter } from './scheduler';
import { agentRouter } from './agent';

const apiRouter = Router();

apiRouter.use('/upload', uploadRouter);
apiRouter.use('/charts', chartRouter);
apiRouter.use('/ppt', pptRouter);
apiRouter.use('/scheduler', schedulerRouter);
apiRouter.use('/agents', agentRouter);

export { apiRouter };
