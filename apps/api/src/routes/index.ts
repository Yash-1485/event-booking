import { Router } from 'express';
import authRouter from './auth.routes.js';
import bookingRouter from './booking.routes.js';
import eventRouter from './event.routes.js';

const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/events', eventRouter);
apiRouter.use('/bookings', bookingRouter);

export default apiRouter;
