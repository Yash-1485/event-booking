import { beforeEach, describe, expect, it, vi } from 'vitest';
import { eventService } from '@/services/event.service';

const mockApiRequest = vi.fn();

vi.mock('@/lib/api', () => ({
    apiRequest: (...args: unknown[]) => mockApiRequest(...args),
}));

describe('eventService', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockApiRequest.mockResolvedValue({
            items: [],
            total: 0,
            page: 1,
            limit: 9,
            totalPages: 1,
        });
    });

    it('calls /events with serialized pagination and filter query params', async () => {
        await eventService.listEvents({
            page: 2,
            limit: 6,
            category: 'CONFERENCE',
            search: 'summit',
        });

        expect(mockApiRequest).toHaveBeenCalledWith(
            '/events?page=2&limit=6&category=CONFERENCE&search=summit',
        );
    });

    it('omits undefined and empty query params in listEvents', async () => {
        await eventService.listEvents({ page: 1, search: '' });

        expect(mockApiRequest).toHaveBeenCalledWith('/events?page=1');
    });

    it('calls /events/search with advanced filter params', async () => {
        await eventService.searchEvents({
            page: 1,
            limit: 9,
            name: 'Rock',
            venue: 'Arena',
            minPrice: 20,
            maxPrice: 100,
        });

        expect(mockApiRequest).toHaveBeenCalledWith(
            '/events/search?page=1&limit=9&name=Rock&venue=Arena&minPrice=20&maxPrice=100',
        );
    });
});
