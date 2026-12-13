import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminEventsManager } from '@/components/admin/AdminEventsManager';
import type { EventItem } from '@/types/event.types';

const mockListEvents = vi.fn();
const mockDeleteEvent = vi.fn();

vi.mock('@/services/event.service', () => ({
    eventService: {
        listEvents: (...args: unknown[]) => mockListEvents(...args),
        deleteEvent: (...args: unknown[]) => mockDeleteEvent(...args),
        createEvent: vi.fn(),
        updateEvent: vi.fn(),
        addSeats: vi.fn(),
    },
}));

const sampleEvent: EventItem = {
    id: 'evt-1',
    eventCode: 'CONF-2027-01',
    name: 'Tech Summit',
    venue: 'Main Hall',
    category: 'CONFERENCE',
    description: 'Annual engineering summit.',
    dateTime: new Date(Date.now() + 86400000 * 10).toISOString(),
    price: 99,
    totalSeats: 100,
    availableSeats: 80,
};

describe('AdminEventsManager', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockListEvents.mockResolvedValue({
            items: [sampleEvent],
            total: 1,
            page: 1,
            limit: 10,
            totalPages: 1,
        });
    });

    it('renders events table with Edit, Add Seats, and Delete actions', async () => {
        render(<AdminEventsManager />);

        expect(await screen.findByText('Tech Summit')).toBeInTheDocument();
        expect(screen.getByText('CONF-2027-01')).toBeInTheDocument();
        expect(screen.getByText('80 / 100')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /new event/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /add seats/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();
    });

    it('deletes an event after confirmation and reloads list', async () => {
        const user = userEvent.setup();
        mockDeleteEvent.mockResolvedValue(null);

        render(<AdminEventsManager />);
        await screen.findByText('Tech Summit');

        await user.click(screen.getByRole('button', { name: /delete/i }));
        await user.click(await screen.findByRole('button', { name: /confirm delete/i }));

        await waitFor(() => {
            expect(mockDeleteEvent).toHaveBeenCalledWith('evt-1');
            expect(mockListEvents).toHaveBeenCalledTimes(2);
        });
    });
});
