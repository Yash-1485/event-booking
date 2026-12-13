'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ApiError } from '@/lib/errors';
import { formatDateTime, formatPrice } from '@/lib/format';
import { bookingService } from '@/services/booking.service';
import type { EventItem } from '@/types/event.types';
import { validateTicketCount } from '@/validators/booking.validator';

interface BookEventDialogProps {
    event: EventItem | null;
    onClose: () => void;
    onBooked: () => void;
}

/**
 * Modal dialog allowing the user to select ticket quantity and confirm a booking.
 */
export function BookEventDialog({ event, onClose, onBooked }: BookEventDialogProps) {
    const [tickets, setTickets] = useState('1');
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setTickets('1');
        setError(null);
    }, [event]);

    if (!event) {
        return null;
    }

    const parsedTickets = Number(tickets);
    const totalAmount =
        Number.isFinite(parsedTickets) && parsedTickets > 0
            ? Number(event.price) * parsedTickets
            : 0;

    async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
        formEvent.preventDefault();
        if (!event) {
            return;
        }
        setError(null);

        const validationError = validateTicketCount(parsedTickets, event.availableSeats);
        if (validationError) {
            setError(validationError);
            return;
        }

        setIsSubmitting(true);
        try {
            await bookingService.bookEvent(event.id, parsedTickets);
            onBooked();
            onClose();
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Unable to complete booking');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Dialog open={Boolean(event)} onOpenChange={(open) => !open && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{event.name}</DialogTitle>
                    <DialogDescription>
                        {event.venue} · {formatDateTime(event.dateTime)}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    {error && (
                        <Alert variant="destructive">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Price per ticket</span>
                        <span className="font-medium">{formatPrice(event.price)}</span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Available seats</span>
                        <span className="font-medium">{event.availableSeats}</span>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="booking-tickets">Tickets</Label>
                        <Input
                            id="booking-tickets"
                            type="number"
                            min={1}
                            max={event.availableSeats}
                            value={tickets}
                            onChange={(e) => setTickets(e.target.value)}
                            required
                        />
                    </div>

                    <div className="flex items-center justify-between border-t pt-3 text-base font-semibold">
                        <span>Total</span>
                        <span>{formatPrice(totalAmount)}</span>
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'Booking...' : 'Confirm Booking'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
