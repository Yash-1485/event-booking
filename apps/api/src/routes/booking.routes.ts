import { Router } from 'express';
import { bookingController } from '../containers/booking.container.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const bookingRouter = Router();

bookingRouter.use(authenticate);

bookingRouter.get('/me', bookingController.getMyBookings);
bookingRouter.get('/:id', bookingController.getById);
bookingRouter.post('/:id/cancel', bookingController.cancel);

export default bookingRouter;
