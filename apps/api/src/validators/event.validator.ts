import { z } from 'zod';

const eventCategories = [
    'CONCERT',
    'CONFERENCE',
    'SPORTS',
    'THEATER',
    'WORKSHOP',
    'OTHER',
] as const;

export const createEventSchema = z.object({
    eventCode: z.string().trim().min(1, 'Event code is required').max(50),
    name: z.string().trim().min(1, 'Event name is required').max(150),
    venue: z.string().trim().min(1, 'Venue is required').max(150),
    category: z.enum(eventCategories),
    description: z.string().trim().min(1, 'Description is required').max(2000),
    dateTime: z.string().datetime({ message: 'Valid ISO dateTime is required' }),
    price: z.number().nonnegative('Price must be non-negative'),
    totalSeats: z.number().int().positive('Total seats must be a positive integer'),
});

export const updateEventSchema = z
    .object({
        eventCode: z.string().trim().min(1).max(50).optional(),
        name: z.string().trim().min(1).max(150).optional(),
        venue: z.string().trim().min(1).max(150).optional(),
        category: z.enum(eventCategories).optional(),
        description: z.string().trim().min(1).max(2000).optional(),
        dateTime: z.string().datetime().optional(),
        price: z.number().nonnegative().optional(),
        totalSeats: z.number().int().positive().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
        message: 'At least one field must be provided for update',
    });

export const addSeatsSchema = z.object({
    seats: z.number().int().positive('Seats to add must be a positive integer'),
});

export const listEventsQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional(),
    category: z.enum(eventCategories).optional(),
    venue: z.string().trim().min(1).optional(),
    search: z.string().trim().min(1).optional(),
});

export const searchEventsQuerySchema = z.object({
    page: z.coerce.number().int().positive().optional(),
    limit: z.coerce.number().int().positive().max(50).optional(),
    name: z.string().trim().min(1).optional(),
    venue: z.string().trim().min(1).optional(),
    category: z.enum(eventCategories).optional(),
    dateFrom: z.string().datetime().optional(),
    dateTo: z.string().datetime().optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().nonnegative().optional(),
});
