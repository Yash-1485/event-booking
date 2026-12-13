import type { Booking } from '@prisma/client';
import type { IBookingRepository } from '../repositories/booking.repository.js';
import type { IEventRepository } from '../repositories/event.repository.js';
import type { BookingWithEvent, CreateBookingInput } from '../types/booking.types.js';
import type { AuthUser } from '../types/common.types.js';
import {
    BadRequestError,
    ConflictError,
    ForbiddenError,
    NotFoundError,
} from '../utils/errors.js';

export class BookingService {
    constructor(
        private readonly bookingRepository: IBookingRepository,
        private readonly eventRepository: IEventRepository,
    ) {}

    async createBooking(userId: string, input: CreateBookingInput): Promise<Booking> {
        if (!Number.isInteger(input.tickets) || input.tickets < 1) {
            throw new BadRequestError('Tickets must be at least 1', 'INVALID_TICKET_COUNT');
        }

        const event = await this.eventRepository.findById(input.eventId);
        if (!event) {
            throw new NotFoundError('Event not found', 'EVENT_NOT_FOUND');
        }

        if (event.dateTime <= new Date()) {
            throw new BadRequestError('Cannot book tickets for a past event', 'EVENT_ALREADY_PASSED');
        }

        if (event.availableSeats < input.tickets) {
            throw new ConflictError('Not enough available seats', 'INSUFFICIENT_SEATS');
        }

        const totalPrice = Number((Number(event.price) * input.tickets).toFixed(2));

        return this.bookingRepository.createWithSeatDecrement({
            userId,
            eventId: event.id,
            tickets: input.tickets,
            totalPrice,
        });
    }

    async getUserBookings(userId: string): Promise<BookingWithEvent[]> {
        return this.bookingRepository.findByUserId(userId);
    }

    async getBookingById(bookingId: string, requester: AuthUser): Promise<Booking> {
        const booking = await this.bookingRepository.findById(bookingId);
        if (!booking) {
            throw new NotFoundError('Booking not found', 'BOOKING_NOT_FOUND');
        }

        if (booking.userId !== requester.userId && requester.role !== 'ADMIN') {
            throw new ForbiddenError('You do not have access to this booking', 'FORBIDDEN');
        }
        return booking;
    }

    async cancelBooking(bookingId: string, requester: AuthUser): Promise<Booking> {
        const booking = await this.bookingRepository.findById(bookingId);
        if (!booking) {
            throw new NotFoundError('Booking not found', 'BOOKING_NOT_FOUND');
        }

        if (booking.userId !== requester.userId) {
            throw new ForbiddenError('Only the booking owner can cancel this booking', 'FORBIDDEN');
        }

        if (booking.status === 'CANCELLED') {
            throw new ConflictError('Booking is already cancelled', 'BOOKING_ALREADY_CANCELLED');
        }

        const event = await this.eventRepository.findById(booking.eventId);
        if (event && event.dateTime <= new Date()) {
            throw new BadRequestError(
                'Cannot cancel booking after the event has started',
                'EVENT_ALREADY_STARTED',
            );
        }

        return this.bookingRepository.cancelWithSeatRestore(booking.id);
    }
}
