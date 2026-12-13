import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EventsDashboard } from '@/components/events/EventsDashboard';
import { ApiError } from '@/lib/errors';
import type { EventItem } from '@/types/event.types';

const mockListEvents = vi.fn();
const mockSearchEvents = vi.fn();

vi.mock('@/services/event.service', () => ({
    eventService: {
        listEvents: (...args: unknown[]) => mockListEvents(...args),
        searchEvents: (...args: unknown[]) => mockSearchEvents(...args),
    },
}));

const sampleEvent: EventItem = {
    id: 'evt-1',
    eventCode: 'CONC-2027-02',
    name: 'Indie Rock Night',
    venue: 'City Amphitheater',
    category: 'CONCERT',
    description: 'Live performances under the stars.',
    dateTime: new Date(Date.now() + 86400000 * 10).toISOString(),
    price: 59.5,
    totalSeats: 200,
    availableSeats: 120,
};

describe('EventsDashboard', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('loads and displays upcoming events with pagination', async () => {
        mockListEvents.mockResolvedValue({
            items: [sampleEvent],
            total: 12,
            page: 1,
            limit: 9,
            totalPages: 2,
        });

        render(<EventsDashboard />);

        expect(await screen.findByText('Indie Rock Night')).toBeInTheDocument();
        expect(screen.getByText(/page 1 of 2/i)).toBeInTheDocument();
        expect(mockListEvents).toHaveBeenCalledWith({ page: 1, limit: 9 });
        expect(screen.queryByLabelText(/min price/i)).not.toBeInTheDocument();
    });

    it('shows empty state when no events match', async () => {
        mockListEvents.mockResolvedValue({
            items: [],
            total: 0,
            page: 1,
            limit: 9,
            totalPages: 0,
        });

        render(<EventsDashboard />);

        expect(await screen.findByText(/no upcoming events found/i)).toBeInTheDocument();
    });

    it('displays error alert when loading events fails', async () => {
        mockListEvents.mockRejectedValue(new ApiError(500, 'SERVER_ERROR', 'Failed to load'));

        render(<EventsDashboard />);

        expect(await screen.findByRole('alert')).toHaveTextContent('Failed to load');
    });

    it('toggles filter sidebar, applies price filters, and clears all filters', async () => {
        const user = userEvent.setup();
        mockListEvents.mockResolvedValue({
            items: [sampleEvent],
            total: 1,
            page: 1,
            limit: 9,
            totalPages: 1,
        });
        mockSearchEvents.mockResolvedValue({
            items: [sampleEvent],
            total: 1,
            page: 1,
            limit: 9,
            totalPages: 1,
        });

        render(<EventsDashboard />);
        await screen.findByText('Indie Rock Night');

        // Open filters sidebar
        await user.click(screen.getByRole('button', { name: /filters/i }));
        expect(screen.getByLabelText(/min price/i)).toBeInTheDocument();

        await user.type(screen.getByLabelText(/search/i), 'Indie');
        await user.type(screen.getByLabelText(/min price/i), '20');
        await user.click(screen.getByRole('button', { name: /apply/i }));

        await waitFor(() => {
            expect(mockSearchEvents).toHaveBeenCalledWith({
                page: 1,
                limit: 9,
                name: 'Indie',
                minPrice: 20,
            });
        });
        expect(screen.queryByLabelText(/min price/i)).not.toBeInTheDocument();

        // Re-open filters and click Clear All inside filter card
        await user.click(screen.getByRole('button', { name: /filters/i }));
        expect(screen.getByLabelText(/min price/i)).toBeInTheDocument();
        await user.click(screen.getAllByRole('button', { name: /clear all/i })[1]);

        await waitFor(() => {
            expect(mockListEvents).toHaveBeenLastCalledWith({ page: 1, limit: 9 });
        });
        expect(screen.queryByLabelText(/min price/i)).not.toBeInTheDocument();
    });
});
