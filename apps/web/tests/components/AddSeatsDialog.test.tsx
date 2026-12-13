import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AddSeatsDialog } from '@/components/admin/AddSeatsDialog';
import { ApiError } from '@/lib/errors';
import type { EventItem } from '@/types/event.types';

const mockAddSeats = vi.fn();

vi.mock('@/services/event.service', () => ({
    eventService: {
        addSeats: (...args: unknown[]) => mockAddSeats(...args),
    },
}));

const sampleEvent: EventItem = {
    id: 'evt-1',
    eventCode: 'CONF-2027-01',
    name: 'Tech Summit',
    venue: 'Main Hall',
    category: 'CONFERENCE',
    description: 'Annual engineering summit.',
    dateTime: '2027-05-10T14:00:00.000Z',
    price: 99,
    totalSeats: 100,
    availableSeats: 25,
};

describe('AddSeatsDialog', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('validates positive integer seats before submitting', async () => {
        const user = userEvent.setup();

        render(<AddSeatsDialog event={sampleEvent} onClose={vi.fn()} onUpdated={vi.fn()} />);

        const input = screen.getByLabelText(/seats to add/i);
        await user.clear(input);
        await user.type(input, '0');
        await user.click(screen.getByRole('button', { name: /add seats/i }));

        expect(screen.getByRole('alert')).toHaveTextContent(/at least 1/i);
        expect(mockAddSeats).not.toHaveBeenCalled();
    });

    it('calls addSeats and notifies parent on success', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        const onUpdated = vi.fn();
        mockAddSeats.mockResolvedValue({ event: { ...sampleEvent, totalSeats: 150 } });

        render(<AddSeatsDialog event={sampleEvent} onClose={onClose} onUpdated={onUpdated} />);

        const input = screen.getByLabelText(/seats to add/i);
        await user.clear(input);
        await user.type(input, '50');
        await user.click(screen.getByRole('button', { name: /add seats/i }));

        await waitFor(() => {
            expect(mockAddSeats).toHaveBeenCalledWith('evt-1', 50);
            expect(onUpdated).toHaveBeenCalledTimes(1);
            expect(onClose).toHaveBeenCalledTimes(1);
        });
    });

    it('displays API error when addSeats fails', async () => {
        const user = userEvent.setup();
        mockAddSeats.mockRejectedValue(new ApiError(403, 'FORBIDDEN', 'Admin access required'));

        render(<AddSeatsDialog event={sampleEvent} onClose={vi.fn()} onUpdated={vi.fn()} />);

        await user.click(screen.getByRole('button', { name: /add seats/i }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Admin access required');
    });
});
