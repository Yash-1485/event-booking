import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EventFormDialog } from '@/components/admin/EventFormDialog';
import { ApiError } from '@/lib/errors';
import type { EventItem } from '@/types/event.types';

const mockCreateEvent = vi.fn();
const mockUpdateEvent = vi.fn();

vi.mock('@/services/event.service', () => ({
    eventService: {
        createEvent: (...args: unknown[]) => mockCreateEvent(...args),
        updateEvent: (...args: unknown[]) => mockUpdateEvent(...args),
    },
}));

const existingEvent: EventItem = {
    id: 'evt-1',
    eventCode: 'CONF-2027-01',
    name: 'Tech Summit',
    venue: 'Main Hall',
    category: 'CONFERENCE',
    description: 'Annual engineering summit.',
    dateTime: '2027-05-10T14:00:00.000Z',
    price: 99,
    totalSeats: 100,
    availableSeats: 80,
};

describe('EventFormDialog', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('validates required fields before creating an event', async () => {
        const user = userEvent.setup();
        render(
            <EventFormDialog
                open={true}
                event={null}
                onClose={vi.fn()}
                onSaved={vi.fn()}
            />,
        );

        await user.click(screen.getByRole('button', { name: /create event/i }));

        expect(screen.getByRole('alert')).toHaveTextContent(/event code is required/i);
        expect(mockCreateEvent).not.toHaveBeenCalled();
    });

    it('submits createEvent with valid inputs and calls onSaved and onClose', async () => {
        const user = userEvent.setup();
        const onSaved = vi.fn();
        const onClose = vi.fn();
        mockCreateEvent.mockResolvedValue({ event: existingEvent });

        render(
            <EventFormDialog
                open={true}
                event={null}
                onClose={onClose}
                onSaved={onSaved}
            />,
        );

        await user.type(screen.getByLabelText(/event code/i), 'CONF-2027-01');
        await user.type(screen.getByLabelText(/event name/i), 'Tech Summit');
        await user.type(screen.getByLabelText(/venue/i), 'Main Hall');
        await user.type(screen.getByLabelText(/description/i), 'Annual engineering summit.');
        await user.type(screen.getByLabelText(/date & time/i), '2027-05-10T14:00');
        await user.clear(screen.getByLabelText(/price/i));
        await user.type(screen.getByLabelText(/price/i), '99');
        await user.clear(screen.getByLabelText(/total seats/i));
        await user.type(screen.getByLabelText(/total seats/i), '100');

        await user.click(screen.getByRole('button', { name: /create event/i }));

        await waitFor(() => {
            expect(mockCreateEvent).toHaveBeenCalledTimes(1);
            expect(onSaved).toHaveBeenCalledTimes(1);
            expect(onClose).toHaveBeenCalledTimes(1);
        });
    });

    it('pre-fills fields when editing an existing event and displays API error on failure', async () => {
        const user = userEvent.setup();
        mockUpdateEvent.mockRejectedValue(
            new ApiError(409, 'DUPLICATE_EVENT_CODE', 'Event code already exists'),
        );

        render(
            <EventFormDialog
                open={true}
                event={existingEvent}
                onClose={vi.fn()}
                onSaved={vi.fn()}
            />,
        );

        expect(screen.getByLabelText(/event code/i)).toHaveValue('CONF-2027-01');
        expect(screen.getByLabelText(/event name/i)).toHaveValue('Tech Summit');

        await user.click(screen.getByRole('button', { name: /save changes/i }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Event code already exists');
    });
});
