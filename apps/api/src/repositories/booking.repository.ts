import type { Booking } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { BookingWithEvent, CreateBookingRecordInput } from '../types/booking.types.js';
import { ConflictError, NotFoundError } from '../utils/errors.js';

export interface IBookingRepository {
    createWithSeatDecrement(data: CreateBookingRecordInput): Promise<Booking>;
    findById(id: string): Promise<Booking | null>;
    findByUserId(userId: string): Promise<BookingWithEvent[]>;
    cancelWithSeatRestore(bookingId: string): Promise<Booking>;
}

export class PrismaBookingRepository implements IBookingRepository {
    async createWithSeatDecrement(data: CreateBookingRecordInput): Promise<Booking> {
        return prisma.$transaction(async (tx) => {
            const updated = await tx.event.updateMany({
                where: {
                    id: data.eventId,
                    availableSeats: { gte: data.tickets },
                },
                data: {
                    availableSeats: { decrement: data.tickets },
                },
            });

            if (updated.count === 0) {
                throw new ConflictError('Not enough available seats', 'INSUFFICIENT_SEATS');
            }

            return tx.booking.create({
                data: {
                    userId: data.userId,
                    eventId: data.eventId,
                    tickets: data.tickets,
                    totalPrice: data.totalPrice,
                    status: 'CONFIRMED',
                },
            });
        });
    }

    async findById(id: string): Promise<Booking | null> {
        return prisma.booking.findUnique({ where: { id } });
    }

    async findByUserId(userId: string): Promise<BookingWithEvent[]> {
        return prisma.booking.findMany({
            where: { userId },
            orderBy: { bookedAt: 'desc' },
            include: {
                event: {
                    select: {
                        id: true,
                        eventCode: true,
                        name: true,
                        venue: true,
                        category: true,
                        dateTime: true,
                        price: true,
                    },
                },
            },
        });
    }

    async cancelWithSeatRestore(bookingId: string): Promise<Booking> {
        return prisma.$transaction(async (tx) => {
            const booking = await tx.booking.findUnique({ where: { id: bookingId } });
            if (!booking) {
                throw new NotFoundError('Booking not found', 'BOOKING_NOT_FOUND');
            }

            await tx.event.update({
                where: { id: booking.eventId },
                data: { availableSeats: { increment: booking.tickets } },
            });

            return tx.booking.update({
                where: { id: bookingId },
                data: { status: 'CANCELLED' },
            });
        });
    }
}
