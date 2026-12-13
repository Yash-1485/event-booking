export type EventCategory =
    | 'CONCERT'
    | 'CONFERENCE'
    | 'SPORTS'
    | 'THEATER'
    | 'WORKSHOP'
    | 'OTHER';

export const EVENT_CATEGORIES: EventCategory[] = [
    'CONCERT',
    'CONFERENCE',
    'SPORTS',
    'THEATER',
    'WORKSHOP',
    'OTHER',
];

export interface EventItem {
    id: string;
    eventCode: string;
    name: string;
    venue: string;
    category: EventCategory;
    description: string;
    dateTime: string;
    price: number | string;
    totalSeats: number;
    availableSeats: number;
    createdAt?: string;
    updatedAt?: string;
}

export interface ListEventsParams {
    page?: number;
    limit?: number;
    category?: EventCategory;
    venue?: string;
    search?: string;
}

export interface SearchEventsParams {
    page?: number;
    limit?: number;
    name?: string;
    venue?: string;
    category?: EventCategory;
    dateFrom?: string;
    dateTo?: string;
    minPrice?: number;
    maxPrice?: number;
}

export interface CreateEventInput {
    eventCode: string;
    name: string;
    venue: string;
    category: EventCategory;
    description: string;
    dateTime: string;
    price: number;
    totalSeats: number;
}

export type UpdateEventInput = Partial<CreateEventInput>;
