import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bookingService } from '@/services/booking.service';

const mockApiRequest = vi.fn();

vi.mock('@/lib/api', () => ({
    apiRequest: (...args: unknown[]) => mockApiRequest(...args),
}));

describe('bookingService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockApiRequest.mockResolvedValue({});
    });

    it('calls POST /events/:id/book with ticket count', async () => {
        await bookingService.bookEvent('evt-1', 3);

        expect(mockApiRequest).toHaveBeenCalledWith('/events/evt-1/book', {
            method: 'POST',
            body: JSON.stringify({ tickets: 3 }),
        });
    });

    it('calls GET /bookings/me to fetch user bookings', async () => {
        await bookingService.getMyBookings();

        expect(mockApiRequest).toHaveBeenCalledWith('/bookings/me');
    });

    it('calls POST /bookings/:id/cancel to cancel a booking', async () => {
        await bookingService.cancelBooking('bk-1');

        expect(mockApiRequest).toHaveBeenCalledWith('/bookings/bk-1/cancel', {
            method: 'POST',
        });
    });
});
