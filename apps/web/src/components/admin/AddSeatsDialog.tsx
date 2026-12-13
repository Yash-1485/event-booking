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
import { eventService } from '@/services/event.service';
import type { EventItem } from '@/types/event.types';
import { validateAddSeats } from '@/validators/event.validator';

interface AddSeatsDialogProps {
    event: EventItem | null;
    onClose: () => void;
    onUpdated: () => void;
}

/**
 * Dialog allowing admins to add seat capacity to an existing event.
 */
export function AddSeatsDialog({ event, onClose, onUpdated }: AddSeatsDialogProps) {
    const [seats, setSeats] = useState('10');
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setSeats('10');
        setError(null);
    }, [event]);

    if (!event) {
        return null;
    }

    async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
        formEvent.preventDefault();
        if (!event) {
            return;
        }
        setError(null);

        const parsedSeats = Number(seats);
        const validationError = validateAddSeats(parsedSeats);
        if (validationError) {
            setError(validationError);
            return;
        }

        setIsSubmitting(true);
        try {
            await eventService.addSeats(event.id, parsedSeats);
            onUpdated();
            onClose();
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Unable to add seats');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Dialog open={Boolean(event)} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                    <DialogTitle>Add Seats — {event.name}</DialogTitle>
                    <DialogDescription>
                        Current capacity: {event.availableSeats} / {event.totalSeats} seats
                        available.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    {error && (
                        <Alert variant="destructive">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    <div className="space-y-1.5">
                        <Label htmlFor="add-seats-input">Seats to add</Label>
                        <Input
                            id="add-seats-input"
                            type="number"
                            min="1"
                            value={seats}
                            onChange={(e) => setSeats(e.target.value)}
                        />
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
                            {isSubmitting ? 'Adding...' : 'Add Seats'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
