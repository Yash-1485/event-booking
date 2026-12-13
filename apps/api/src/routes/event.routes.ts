import { Router } from 'express';
import { bookingController } from '../containers/booking.container.js';
import { eventController } from '../containers/event.container.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.js';
import { bookEventSchema } from '../validators/booking.validator.js';
import {
    addSeatsSchema,
    createEventSchema,
    listEventsQuerySchema,
    searchEventsQuerySchema,
    updateEventSchema,
} from '../validators/event.validator.js';

const eventRouter = Router();

eventRouter.use(authenticate);

eventRouter.get('/', validate(listEventsQuerySchema, 'query'), eventController.list);
eventRouter.get('/search', validate(searchEventsQuerySchema, 'query'), eventController.search);
eventRouter.get('/:id', eventController.getById);

eventRouter.post('/', authorize('ADMIN'), validate(createEventSchema), eventController.create);
eventRouter.put('/:id', authorize('ADMIN'), validate(updateEventSchema), eventController.update);
eventRouter.delete('/:id', authorize('ADMIN'), eventController.remove);

eventRouter.post('/:id/add-seats', authorize('ADMIN'), validate(addSeatsSchema), eventController.addSeats);
eventRouter.post('/:id/book', validate(bookEventSchema), bookingController.bookForEvent);

export default eventRouter;
