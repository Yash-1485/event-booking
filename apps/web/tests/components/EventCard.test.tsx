import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EventCard } from '@/components/events/EventCard';
import type { EventItem } from '@/types/event.types';

const futureDate = new Date(Date.now() + 86400000 * 7).toISOString();
const pastDate = new Date(Date.now() - 86400000).toISOString();

const baseEvent: EventItem = {
    id: 'evt-1',
    eventCode: 'CONF-2027-01',
    name: 'Full-Stack Engineering Summit',
    venue: 'Tech Convention Center',
    category: 'CONFERENCE',
    description: 'Deep-dive sessions on TypeScript and PostgreSQL.',
    dateTime: futureDate,
    price: 129,
    totalSeats: 150,
    availableSeats: 42,
};

describe('EventCard', () => {
    it('renders event details and enables Book button for upcoming available event', async () => {
        const user = userEvent.setup();
        const onBook = vi.fn();

        render(<EventCard event={baseEvent} onBook={onBook} />);

        expect(screen.getByText('Full-Stack Engineering Summit')).toBeInTheDocument();
        expect(screen.getByText('CONF-2027-01')).toBeInTheDocument();
        expect(screen.getByText('CONFERENCE')).toBeInTheDocument();
        expect(screen.getByText(/tech convention center/i)).toBeInTheDocument();
        expect(screen.getByText(/42 \/ 150 seats/i)).toBeInTheDocument();
        expect(screen.getByText('$129.00')).toBeInTheDocument();

        const bookButton = screen.getByRole('button', { name: /^book$/i });
        expect(bookButton).toBeEnabled();
        await user.click(bookButton);
        expect(onBook).toHaveBeenCalledWith(baseEvent);
    });

    it('disables booking with Sold Out label when availableSeats is 0', () => {
        render(<EventCard event={{ ...baseEvent, availableSeats: 0 }} onBook={vi.fn()} />);

        const btn = screen.getByRole('button', { name: /sold out/i });
        expect(btn).toBeDisabled();
    });

    it('disables booking with Event Started label when dateTime is in the past', () => {
        render(<EventCard event={{ ...baseEvent, dateTime: pastDate }} onBook={vi.fn()} />);

        const btn = screen.getByRole('button', { name: /event started/i });
        expect(btn).toBeDisabled();
    });
});
