import { z } from 'zod';

export const createBookingSchema = z.object({
    eventId: z.string().trim().min(1, 'Event ID is required'),
    tickets: z.number().int().positive('Tickets must be at least 1'),
});
