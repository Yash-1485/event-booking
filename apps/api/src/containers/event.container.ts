import { EventController } from '../controllers/event.controller.js';
import { PrismaEventRepository } from '../repositories/event.repository.js';
import { EventService } from '../services/event.service.js';

const eventRepository = new PrismaEventRepository();
const eventService = new EventService(eventRepository);

export const eventController = new EventController(eventService);
