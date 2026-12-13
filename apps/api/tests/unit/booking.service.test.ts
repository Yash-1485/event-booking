import { BookingService } from '../../src/services/booking.service.js';
import {
    BadRequestError,
    ConflictError,
    ForbiddenError,
    NotFoundError,
} from '../../src/utils/errors.js';
import { InMemoryBookingRepository } from '../fixtures/inMemoryBookingRepository.js';
import { InMemoryEventRepository } from '../fixtures/inMemoryEventRepository.js';

describe('BookingService (Unit)', () => {
    let eventRepository: InMemoryEventRepository;
    let bookingRepository: InMemoryBookingRepository;
    let bookingService: BookingService;

    const futureDate = (daysAhead = 10) => new Date(Date.now() + daysAhead * 86_400_000);

    beforeEach(() => {
        eventRepository = new InMemoryEventRepository();
        bookingRepository = new InMemoryBookingRepository(eventRepository);
        bookingService = new BookingService(bookingRepository, eventRepository);
    });

    describe('createBooking', () => {
        it('creates a confirmed booking, calculates totalPrice, and decrements availableSeats', async () => {
            const event = await eventRepository.create({
                eventCode: 'CONF-100',
                name: 'Tech Conf',
                venue: 'Main Hall',
                category: 'CONFERENCE',
                description: 'Conf',
                dateTime: futureDate(10),
                price: 50,
                totalSeats: 10,
                availableSeats: 10,
            });

            const booking = await bookingService.createBooking('user_1', {
                eventId: event.id,
                tickets: 3,
            });

            expect(booking.userId).toBe('user_1');
            expect(booking.eventId).toBe(event.id);
            expect(booking.tickets).toBe(3);
            expect(Number(booking.totalPrice)).toBe(150);
            expect(booking.status).toBe('CONFIRMED');

            const updatedEvent = await eventRepository.findById(event.id);
            expect(updatedEvent?.availableSeats).toBe(7);
        });

        it('throws BadRequestError when tickets is less than 1 or non-integer', async () => {
            await expect(
                bookingService.createBooking('user_1', { eventId: 'event_1', tickets: 0 }),
            ).rejects.toThrow(BadRequestError);

            await expect(
                bookingService.createBooking('user_1', { eventId: 'event_1', tickets: 1.5 }),
            ).rejects.toThrow(BadRequestError);
        });

        it('throws NotFoundError when event does not exist', async () => {
            await expect(
                bookingService.createBooking('user_1', { eventId: 'missing-event', tickets: 2 }),
            ).rejects.toThrow(NotFoundError);
        });

        it('throws BadRequestError when trying to book a past event', async () => {
            const pastEvent = await eventRepository.create({
                eventCode: 'PAST-1',
                name: 'Past Show',
                venue: 'Club',
                category: 'CONCERT',
                description: 'Ended',
                dateTime: new Date(Date.now() - 86_400_000),
                price: 40,
                totalSeats: 20,
                availableSeats: 20,
            });

            await expect(
                bookingService.createBooking('user_1', { eventId: pastEvent.id, tickets: 1 }),
            ).rejects.toThrow(BadRequestError);
        });

        it('throws ConflictError when requested tickets exceed availableSeats', async () => {
            const event = await eventRepository.create({
                eventCode: 'LOW-SEATS',
                name: 'Small Workshop',
                venue: 'Room 2',
                category: 'WORKSHOP',
                description: 'Limited',
                dateTime: futureDate(5),
                price: 25,
                totalSeats: 5,
                availableSeats: 2,
            });

            await expect(
                bookingService.createBooking('user_1', { eventId: event.id, tickets: 3 }),
            ).rejects.toThrow(ConflictError);
        });
    });

    describe('getBookingById & cancelBooking', () => {
        it('allows owner to cancel booking and restores availableSeats', async () => {
            const event = await eventRepository.create({
                eventCode: 'CANC-1',
                name: 'Theater Play',
                venue: 'Grand Theater',
                category: 'THEATER',
                description: 'Drama',
                dateTime: futureDate(8),
                price: 60,
                totalSeats: 10,
                availableSeats: 10,
            });

            const booking = await bookingService.createBooking('user_1', {
                eventId: event.id,
                tickets: 4,
            });

            const cancelled = await bookingService.cancelBooking(booking.id, {
                userId: 'user_1',
                role: 'USER',
            });

            expect(cancelled.status).toBe('CANCELLED');
            const updatedEvent = await eventRepository.findById(event.id);
            expect(updatedEvent?.availableSeats).toBe(10);
        });

        it('throws ForbiddenError when a non-owner USER tries to view or cancel another user booking', async () => {
            const event = await eventRepository.create({
                eventCode: 'OWN-1',
                name: 'Sports Match',
                venue: 'Stadium',
                category: 'SPORTS',
                description: 'Match',
                dateTime: futureDate(8),
                price: 75,
                totalSeats: 50,
                availableSeats: 50,
            });

            const booking = await bookingService.createBooking('user_1', {
                eventId: event.id,
                tickets: 2,
            });

            await expect(
                bookingService.getBookingById(booking.id, { userId: 'user_2', role: 'USER' }),
            ).rejects.toThrow(ForbiddenError);

            await expect(
                bookingService.cancelBooking(booking.id, { userId: 'user_2', role: 'USER' }),
            ).rejects.toThrow(ForbiddenError);
        });

        it('throws ConflictError when cancelling an already-cancelled booking', async () => {
            const event = await eventRepository.create({
                eventCode: 'CANC-2',
                name: 'Concert',
                venue: 'Arena',
                category: 'CONCERT',
                description: 'Live',
                dateTime: futureDate(8),
                price: 80,
                totalSeats: 50,
                availableSeats: 50,
            });

            const booking = await bookingService.createBooking('user_1', {
                eventId: event.id,
                tickets: 2,
            });

            await bookingService.cancelBooking(booking.id, { userId: 'user_1', role: 'USER' });

            await expect(
                bookingService.cancelBooking(booking.id, { userId: 'user_1', role: 'USER' }),
            ).rejects.toThrow(ConflictError);
        });

        it('throws ForbiddenError when an ADMIN who did not make the booking tries to cancel it', async () => {
            const event = await eventRepository.create({
                eventCode: 'OWNER-ONLY',
                name: 'Owner Only Event',
                venue: 'Hall',
                category: 'CONFERENCE',
                description: 'Conf',
                dateTime: futureDate(8),
                price: 50,
                totalSeats: 20,
                availableSeats: 20,
            });

            const booking = await bookingService.createBooking('user_1', {
                eventId: event.id,
                tickets: 1,
            });

            await expect(
                bookingService.cancelBooking(booking.id, { userId: 'admin_1', role: 'ADMIN' }),
            ).rejects.toThrow(ForbiddenError);
        });

        it('throws BadRequestError when cancelling a booking after the event has started', async () => {
            const event = await eventRepository.create({
                eventCode: 'STARTED-1',
                name: 'Started Event',
                venue: 'Hall',
                category: 'CONCERT',
                description: 'Live',
                dateTime: futureDate(1),
                price: 50,
                totalSeats: 20,
                availableSeats: 20,
            });

            const booking = await bookingService.createBooking('user_1', {
                eventId: event.id,
                tickets: 2,
            });

            // Simulate time passing so the event has started
            await eventRepository.update(event.id, {
                dateTime: new Date(Date.now() - 60_000),
            });

            await expect(
                bookingService.cancelBooking(booking.id, { userId: 'user_1', role: 'USER' }),
            ).rejects.toThrow(BadRequestError);
        });
    });
});
