import { Router } from 'express';
import { bookingController } from '../containers/booking.container.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.js';
import { createBookingSchema } from '../validators/booking.validator.js';

const bookingRouter = Router();

bookingRouter.use(authenticate);

bookingRouter.post('/', validate(createBookingSchema), bookingController.create);
bookingRouter.get('/me', bookingController.getMyBookings);
bookingRouter.get('/:id', bookingController.getById);
bookingRouter.patch('/:id/cancel', bookingController.cancel);

export default bookingRouter;
