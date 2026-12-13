import { z } from 'zod';

export const bookEventSchema = z.object({
    tickets: z.number().int().positive('Tickets must be at least 1'),
});
