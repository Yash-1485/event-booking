import { BookingController } from '../controllers/booking.controller.js';
import { PrismaBookingRepository } from '../repositories/booking.repository.js';
import { PrismaEventRepository } from '../repositories/event.repository.js';
import { BookingService } from '../services/booking.service.js';

const bookingRepository = new PrismaBookingRepository();
const eventRepository = new PrismaEventRepository();
const bookingService = new BookingService(bookingRepository, eventRepository);

export const bookingController = new BookingController(bookingService);
