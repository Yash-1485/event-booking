import { Prisma, type Booking } from '@prisma/client';
import type { IBookingRepository } from '../../src/repositories/booking.repository.js';
import type { BookingWithEvent, CreateBookingRecordInput } from '../../src/types/booking.types.js';
import { ConflictError, NotFoundError } from '../../src/utils/errors.js';
import type { InMemoryEventRepository } from './inMemoryEventRepository.js';

export class InMemoryBookingRepository implements IBookingRepository {
    private bookings: Booking[] = [];
    private nextId = 1;

    constructor(private readonly eventRepository: InMemoryEventRepository) {}

    async createWithSeatDecrement(data: CreateBookingRecordInput): Promise<Booking> {
        const event = await this.eventRepository.findById(data.eventId);
        if (!event || event.availableSeats < data.tickets) {
            throw new ConflictError('Not enough available seats', 'INSUFFICIENT_SEATS');
        }

        await this.eventRepository.update(event.id, {
            availableSeats: event.availableSeats - data.tickets,
        });

        const booking: Booking = {
            id: `booking_${this.nextId++}`,
            userId: data.userId,
            eventId: data.eventId,
            tickets: data.tickets,
            totalPrice: new Prisma.Decimal(data.totalPrice),
            status: 'CONFIRMED',
            bookedAt: new Date(),
        };
        this.bookings.push(booking);
        return booking;
    }

    async findById(id: string): Promise<Booking | null> {
        return this.bookings.find((b) => b.id === id) ?? null;
    }

    async findByUserId(userId: string): Promise<BookingWithEvent[]> {
        const userBookings = this.bookings
            .filter((b) => b.userId === userId)
            .sort((a, b) => b.bookedAt.getTime() - a.bookedAt.getTime());

        const results: BookingWithEvent[] = [];
        for (const booking of userBookings) {
            const event = await this.eventRepository.findById(booking.eventId);
            if (event) {
                results.push({
                    ...booking,
                    event: {
                        id: event.id,
                        eventCode: event.eventCode,
                        name: event.name,
                        venue: event.venue,
                        category: event.category,
                        dateTime: event.dateTime,
                        price: event.price,
                    },
                });
            }
        }
        return results;
    }

    async cancelWithSeatRestore(bookingId: string): Promise<Booking> {
        const idx = this.bookings.findIndex((b) => b.id === bookingId);
        if (idx === -1) {
            throw new NotFoundError('Booking not found', 'BOOKING_NOT_FOUND');
        }

        const booking = this.bookings[idx];
        const event = await this.eventRepository.findById(booking.eventId);
        if (event) {
            await this.eventRepository.update(event.id, {
                availableSeats: event.availableSeats + booking.tickets,
            });
        }

        const cancelled: Booking = { ...booking, status: 'CANCELLED' };
        this.bookings[idx] = cancelled;
        return cancelled;
    }

    clear(): void {
        this.bookings = [];
        this.nextId = 1;
    }
}
