import type { EventCategory } from '@prisma/client';
import type { PaginationQuery } from './common.types.js';

export interface CreateEventInput {
    eventCode: string;
    name: string;
    venue: string;
    category: EventCategory;
    description: string;
    dateTime: Date | string;
    price: number;
    totalSeats: number;
}

export interface UpdateEventInput {
    eventCode?: string;
    name?: string;
    venue?: string;
    category?: EventCategory;
    description?: string;
    dateTime?: Date | string;
    price?: number;
    totalSeats?: number;
}

export interface CreateEventRecordInput {
    eventCode: string;
    name: string;
    venue: string;
    category: EventCategory;
    description: string;
    dateTime: Date;
    price: number;
    totalSeats: number;
    availableSeats: number;
}

export interface UpdateEventRecordInput {
    eventCode?: string;
    name?: string;
    venue?: string;
    category?: EventCategory;
    description?: string;
    dateTime?: Date;
    price?: number;
    totalSeats?: number;
    availableSeats?: number;
}

export interface ListEventsQuery extends PaginationQuery {
    category?: EventCategory;
    venue?: string;
    search?: string;
}

export interface SearchEventsQuery extends PaginationQuery {
    name?: string;
    venue?: string;
    category?: EventCategory;
    dateFrom?: Date | string;
    dateTo?: Date | string;
    minPrice?: number;
    maxPrice?: number;
}
