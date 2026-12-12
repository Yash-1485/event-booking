import { Router } from 'express';
import { eventController } from '../containers/event.container.js';
import { authenticate, authorize } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.js';
import {
    createEventSchema,
    listEventsQuerySchema,
    updateEventSchema,
} from '../validators/event.validator.js';

const eventRouter = Router();

eventRouter.get('/', validate(listEventsQuerySchema, 'query'), eventController.list);
eventRouter.get('/:id', eventController.getById);
eventRouter.post('/', authenticate, authorize('ADMIN'), validate(createEventSchema), eventController.create);
eventRouter.patch('/:id', authenticate, authorize('ADMIN'), validate(updateEventSchema), eventController.update);
eventRouter.delete('/:id', authenticate, authorize('ADMIN'), eventController.remove);

export default eventRouter;
