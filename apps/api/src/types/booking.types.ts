import type { Booking, Event } from '@prisma/client';

export interface CreateBookingInput {
    eventId: string;
    tickets: number;
}

export interface CreateBookingRecordInput {
    userId: string;
    eventId: string;
    tickets: number;
    totalPrice: number;
}

export type BookingEventSummary = Pick<
    Event,
    'id' | 'eventCode' | 'name' | 'venue' | 'category' | 'dateTime' | 'price'
>;

export type BookingWithEvent = Booking & {
    event: BookingEventSummary;
};
