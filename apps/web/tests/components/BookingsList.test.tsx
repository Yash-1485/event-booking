import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BookingsList } from '@/components/bookings/BookingsList';
import { ApiError } from '@/lib/errors';
import type { BookingWithEvent } from '@/types/booking.types';

const mockGetMyBookings = vi.fn();
const mockCancelBooking = vi.fn();

vi.mock('@/services/booking.service', () => ({
    bookingService: {
        getMyBookings: (...args: unknown[]) => mockGetMyBookings(...args),
        cancelBooking: (...args: unknown[]) => mockCancelBooking(...args),
    },
}));

const futureDate = new Date(Date.now() + 86400000 * 5).toISOString();
const pastDate = new Date(Date.now() - 86400000 * 2).toISOString();

const confirmedFutureBooking: BookingWithEvent = {
    id: 'bk-1',
    userId: 'u-1',
    eventId: 'evt-1',
    tickets: 2,
    totalPrice: 119,
    status: 'CONFIRMED',
    bookedAt: new Date().toISOString(),
    event: {
        id: 'evt-1',
        eventCode: 'CONC-2027-02',
        name: 'Indie Rock Night',
        venue: 'City Amphitheater',
        category: 'CONCERT',
        dateTime: futureDate,
        price: 59.5,
    },
};

const cancelledBooking: BookingWithEvent = {
    ...confirmedFutureBooking,
    id: 'bk-2',
    status: 'CANCELLED',
    event: {
        ...confirmedFutureBooking.event,
        id: 'evt-2',
        name: 'Jazz Evening',
    },
};

const pastConfirmedBooking: BookingWithEvent = {
    ...confirmedFutureBooking,
    id: 'bk-3',
    event: {
        ...confirmedFutureBooking.event,
        id: 'evt-3',
        name: 'Past Tech Talk',
        dateTime: pastDate,
    },
};

describe('BookingsList', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders user bookings and enables Cancel only for confirmed future bookings', async () => {
        mockGetMyBookings.mockResolvedValue({
            bookings: [confirmedFutureBooking, cancelledBooking, pastConfirmedBooking],
        });

        render(<BookingsList />);

        expect(await screen.findByText('Indie Rock Night')).toBeInTheDocument();
        expect(screen.getByText('Jazz Evening')).toBeInTheDocument();
        expect(screen.getByText('Past Tech Talk')).toBeInTheDocument();

        const cancelButtons = screen.getAllByRole('button', { name: /cancel booking/i });
        expect(cancelButtons).toHaveLength(1);
        expect(cancelButtons[0]).toBeEnabled();
    });

    it('cancels a booking and updates its status to CANCELLED without losing event details', async () => {
        const user = userEvent.setup();
        mockGetMyBookings.mockResolvedValue({
            bookings: [confirmedFutureBooking],
        });
        const { event: _omitted, ...bookingWithoutEvent } = confirmedFutureBooking;
        mockCancelBooking.mockResolvedValue({
            booking: { ...bookingWithoutEvent, status: 'CANCELLED' },
        });

        render(<BookingsList />);

        const cancelButton = await screen.findByRole('button', { name: /cancel booking/i });
        await user.click(cancelButton);

        await waitFor(() => {
            expect(mockCancelBooking).toHaveBeenCalledWith('bk-1');
        });
        expect(await screen.findByText('CANCELLED')).toBeInTheDocument();
        expect(screen.getByText('CONC-2027-02')).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
    });

    it('shows empty state when user has no bookings', async () => {
        mockGetMyBookings.mockResolvedValue({ bookings: [] });

        render(<BookingsList />);

        expect(await screen.findByText(/you have no bookings yet/i)).toBeInTheDocument();
    });

    it('displays error alert when cancellation fails', async () => {
        const user = userEvent.setup();
        mockGetMyBookings.mockResolvedValue({
            bookings: [confirmedFutureBooking],
        });
        mockCancelBooking.mockRejectedValue(
            new ApiError(400, 'EVENT_STARTED', 'Cannot cancel after event has started'),
        );

        render(<BookingsList />);

        await user.click(await screen.findByRole('button', { name: /cancel booking/i }));

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'Cannot cancel after event has started',
        );
    });
});
