import type { EventCategory } from './event.types';

export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface BookingEventSummary {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: EventCategory;
    dateTime: string;
    price: number | string;
}

export interface BookingWithEvent {
    id: string;
    userId: string;
    eventId: string;
    tickets: number;
    totalPrice: number | string;
    status: BookingStatus;
    bookedAt: string;
    event: BookingEventSummary;
}

export interface BookEventInput {
    tickets: number;
}
