import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BookEventDialog } from '@/components/bookings/BookEventDialog';
import { ApiError } from '@/lib/errors';
import type { EventItem } from '@/types/event.types';

const mockBookEvent = vi.fn();

vi.mock('@/services/booking.service', () => ({
    bookingService: {
        bookEvent: (...args: unknown[]) => mockBookEvent(...args),
    },
}));

const sampleEvent: EventItem = {
    id: 'evt-1',
    eventCode: 'CONF-2027-01',
    name: 'Full-Stack Engineering Summit',
    venue: 'Tech Convention Center',
    category: 'CONFERENCE',
    description: 'Deep-dive sessions.',
    dateTime: new Date(Date.now() + 86400000 * 7).toISOString(),
    price: 50,
    totalSeats: 100,
    availableSeats: 4,
};

describe('BookEventDialog', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders event details, live total price, and submits valid booking', async () => {
        const user = userEvent.setup();
        const onClose = vi.fn();
        const onBooked = vi.fn();
        mockBookEvent.mockResolvedValue({ booking: { id: 'bk-1' } });

        render(<BookEventDialog event={sampleEvent} onClose={onClose} onBooked={onBooked} />);

        expect(screen.getByText('Full-Stack Engineering Summit')).toBeInTheDocument();
        expect(screen.getAllByText('$50.00')).toHaveLength(2);

        const input = screen.getByLabelText(/tickets/i);
        await user.clear(input);
        await user.type(input, '3');

        expect(screen.getByText('$150.00')).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: /confirm booking/i }));

        await waitFor(() => {
            expect(mockBookEvent).toHaveBeenCalledWith('evt-1', 3);
            expect(onBooked).toHaveBeenCalledTimes(1);
            expect(onClose).toHaveBeenCalledTimes(1);
        });
    });

    it('validates that ticket count does not exceed available seats', async () => {
        const user = userEvent.setup();

        render(<BookEventDialog event={sampleEvent} onClose={vi.fn()} onBooked={vi.fn()} />);

        const input = screen.getByLabelText(/tickets/i);
        await user.clear(input);
        await user.type(input, '5');
        await user.click(screen.getByRole('button', { name: /confirm booking/i }));

        expect(screen.getByRole('alert')).toHaveTextContent(/only 4 seats available/i);
        expect(mockBookEvent).not.toHaveBeenCalled();
    });

    it('displays API error message when booking fails', async () => {
        const user = userEvent.setup();
        mockBookEvent.mockRejectedValue(
            new ApiError(409, 'INSUFFICIENT_SEATS', 'Not enough seats remaining'),
        );

        render(<BookEventDialog event={sampleEvent} onClose={vi.fn()} onBooked={vi.fn()} />);

        await user.click(screen.getByRole('button', { name: /confirm booking/i }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Not enough seats remaining');
    });
});
