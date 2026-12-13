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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ApiError } from '@/lib/errors';
import { eventService } from '@/services/event.service';
import { EVENT_CATEGORIES, type EventCategory, type EventItem } from '@/types/event.types';
import { validateEventForm, type EventFormValues } from '@/validators/event.validator';

interface EventFormDialogProps {
    open: boolean;
    event: EventItem | null;
    onClose: () => void;
    onSaved: () => void;
}

function toDateTimeLocal(isoDate: string): string {
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) {
        return '';
    }
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function getInitialValues(event: EventItem | null): EventFormValues {
    if (!event) {
        return {
            eventCode: '',
            name: '',
            venue: '',
            category: 'CONFERENCE',
            description: '',
            dateTime: '',
            price: '0',
            totalSeats: '50',
        };
    }

    return {
        eventCode: event.eventCode,
        name: event.name,
        venue: event.venue,
        category: event.category,
        description: event.description,
        dateTime: toDateTimeLocal(event.dateTime),
        price: String(event.price),
        totalSeats: String(event.totalSeats),
    };
}

/**
 * Reusable dialog for creating a new event or updating an existing one.
 */
export function EventFormDialog({ open, event, onClose, onSaved }: EventFormDialogProps) {
    const isEditing = Boolean(event);
    const [values, setValues] = useState<EventFormValues>(() => getInitialValues(event));
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (open) {
            setValues(getInitialValues(event));
            setError(null);
        }
    }, [open, event]);

    async function handleSubmit(formEvent: FormEvent<HTMLFormElement>) {
        formEvent.preventDefault();
        setError(null);

        const validationError = validateEventForm(values);
        if (validationError) {
            setError(validationError);
            return;
        }

        const payload = {
            eventCode: values.eventCode.trim(),
            name: values.name.trim(),
            venue: values.venue.trim(),
            category: values.category,
            description: values.description.trim(),
            dateTime: new Date(values.dateTime).toISOString(),
            price: Number(values.price),
            totalSeats: Number(values.totalSeats),
        };

        setIsSubmitting(true);
        try {
            if (event) {
                await eventService.updateEvent(event.id, payload);
            } else {
                await eventService.createEvent(payload);
            }
            onSaved();
            onClose();
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Unable to save event');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={(nextOpen) => !nextOpen && onClose()}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{isEditing ? 'Edit Event' : 'Create Event'}</DialogTitle>
                    <DialogDescription>
                        {isEditing
                            ? 'Update event details below.'
                            : 'Fill in the details to publish a new event.'}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    {error && (
                        <Alert variant="destructive">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="evt-code">Event Code</Label>
                            <Input
                                id="evt-code"
                                placeholder="CONF-2027-01"
                                value={values.eventCode}
                                onChange={(e) =>
                                    setValues((prev) => ({ ...prev, eventCode: e.target.value }))
                                }
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="evt-category">Category</Label>
                            <Select
                                value={values.category}
                                onValueChange={(val) =>
                                    setValues((prev) => ({
                                        ...prev,
                                        category: val as EventCategory,
                                    }))
                                }
                            >
                                <SelectTrigger id="evt-category" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {EVENT_CATEGORIES.map((cat) => (
                                        <SelectItem key={cat} value={cat}>
                                            {cat}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="evt-name">Event Name</Label>
                        <Input
                            id="evt-name"
                            placeholder="Engineering Summit"
                            value={values.name}
                            onChange={(e) =>
                                setValues((prev) => ({ ...prev, name: e.target.value }))
                            }
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="evt-venue">Venue</Label>
                        <Input
                            id="evt-venue"
                            placeholder="Convention Center"
                            value={values.venue}
                            onChange={(e) =>
                                setValues((prev) => ({ ...prev, venue: e.target.value }))
                            }
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="evt-description">Description</Label>
                        <Input
                            id="evt-description"
                            placeholder="Brief event summary..."
                            value={values.description}
                            onChange={(e) =>
                                setValues((prev) => ({ ...prev, description: e.target.value }))
                            }
                        />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                        <div className="space-y-1.5 sm:col-span-1">
                            <Label htmlFor="evt-datetime">Date &amp; Time</Label>
                            <Input
                                id="evt-datetime"
                                type="datetime-local"
                                value={values.dateTime}
                                onChange={(e) =>
                                    setValues((prev) => ({ ...prev, dateTime: e.target.value }))
                                }
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="evt-price">Price</Label>
                            <Input
                                id="evt-price"
                                type="number"
                                min="0"
                                step="0.01"
                                value={values.price}
                                onChange={(e) =>
                                    setValues((prev) => ({ ...prev, price: e.target.value }))
                                }
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label htmlFor="evt-seats">Total Seats</Label>
                            <Input
                                id="evt-seats"
                                type="number"
                                min="1"
                                value={values.totalSeats}
                                onChange={(e) =>
                                    setValues((prev) => ({ ...prev, totalSeats: e.target.value }))
                                }
                            />
                        </div>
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
                            {isSubmitting
                                ? 'Saving...'
                                : isEditing
                                  ? 'Save Changes'
                                  : 'Create Event'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
