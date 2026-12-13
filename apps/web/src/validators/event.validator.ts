import type { EventCategory } from '@/types/event.types';

export interface EventFormValues {
    eventCode: string;
    name: string;
    venue: string;
    category: EventCategory;
    description: string;
    dateTime: string;
    price: string;
    totalSeats: string;
}

/**
 * Validates create/edit event form fields before calling the backend API.
 */
export function validateEventForm(values: EventFormValues): string | null {
    if (!values.eventCode.trim()) {
        return 'Event code is required';
    }
    if (!values.name.trim()) {
        return 'Event name is required';
    }
    if (!values.venue.trim()) {
        return 'Venue is required';
    }
    if (!values.description.trim()) {
        return 'Description is required';
    }
    const parsedDate = new Date(values.dateTime);
    if (!values.dateTime || Number.isNaN(parsedDate.getTime())) {
        return 'Valid date and time is required';
    }
    const price = Number(values.price);
    if (values.price === '' || !Number.isFinite(price) || price < 0) {
        return 'Price must be 0 or greater';
    }
    const seats = Number(values.totalSeats);
    if (!Number.isInteger(seats) || seats < 1) {
        return 'Total seats must be at least 1';
    }
    return null;
}

/**
 * Validates the seat count when adding capacity to an existing event.
 */
export function validateAddSeats(seats: number): string | null {
    if (!Number.isInteger(seats) || seats < 1) {
        return 'Seats to add must be at least 1';
    }
    return null;
}
