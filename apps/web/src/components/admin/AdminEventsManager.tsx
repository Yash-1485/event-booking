'use client';

import { Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AddSeatsDialog } from '@/components/admin/AddSeatsDialog';
import { EventFormDialog } from '@/components/admin/EventFormDialog';
import { Pagination } from '@/components/common/Pagination';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { ApiError } from '@/lib/errors';
import { formatDateTime, formatPrice } from '@/lib/format';
import { eventService } from '@/services/event.service';
import type { EventItem } from '@/types/event.types';

const ADMIN_PAGE_LIMIT = 10;

/**
 * Admin table and dialogs for creating, editing, deleting events, and adding seats.
 */
export function AdminEventsManager() {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
    const [seatsEvent, setSeatsEvent] = useState<EventItem | null>(null);
    const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const loadEvents = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await eventService.listEvents({
                page,
                limit: ADMIN_PAGE_LIMIT,
            });
            setEvents(result.items);
            setTotalPages(result.totalPages || 1);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Unable to load events');
        } finally {
            setIsLoading(false);
        }
    }, [page]);

    useEffect(() => {
        void loadEvents();
    }, [loadEvents]);

    function handleOpenCreate() {
        setEditingEvent(null);
        setIsFormOpen(true);
    }

    function handleOpenEdit(event: EventItem) {
        setEditingEvent(event);
        setIsFormOpen(true);
    }

    async function handleConfirmDelete() {
        if (!deletingEvent) {
            return;
        }
        setIsDeleting(true);
        setError(null);
        try {
            await eventService.deleteEvent(deletingEvent.id);
            setDeletingEvent(null);
            await loadEvents();
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Unable to delete event');
        } finally {
            setIsDeleting(false);
        }
    }

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">Manage Events</h1>
                    <p className="text-sm text-muted-foreground">
                        Create, update, delete events, and manage seat capacity.
                    </p>
                </div>

                <Button type="button" onClick={handleOpenCreate}>
                    <Plus className="size-4" />
                    New Event
                </Button>
            </div>

            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {isLoading ? (
                <p className="py-8 text-center text-sm text-muted-foreground">Loading events...</p>
            ) : events.length === 0 ? (
                <p className="rounded-lg border py-10 text-center text-sm text-muted-foreground">
                    No events found. Create one to get started.
                </p>
            ) : (
                <div className="rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Code</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Venue</TableHead>
                                <TableHead>Date &amp; Time</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Seats</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {events.map((evt) => (
                                <TableRow key={evt.id}>
                                    <TableCell className="font-mono text-xs">
                                        {evt.eventCode}
                                    </TableCell>
                                    <TableCell className="font-medium">{evt.name}</TableCell>
                                    <TableCell>
                                        <Badge variant="secondary">{evt.category}</Badge>
                                    </TableCell>
                                    <TableCell>{evt.venue}</TableCell>
                                    <TableCell>{formatDateTime(evt.dateTime)}</TableCell>
                                    <TableCell>{formatPrice(evt.price)}</TableCell>
                                    <TableCell>
                                        {evt.availableSeats} / {evt.totalSeats}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleOpenEdit(evt)}
                                            >
                                                Edit
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() => setSeatsEvent(evt)}
                                            >
                                                Add Seats
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => setDeletingEvent(evt)}
                                            >
                                                Delete
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

            <EventFormDialog
                open={isFormOpen}
                event={editingEvent}
                onClose={() => setIsFormOpen(false)}
                onSaved={() => void loadEvents()}
            />

            <AddSeatsDialog
                event={seatsEvent}
                onClose={() => setSeatsEvent(null)}
                onUpdated={() => void loadEvents()}
            />

            <Dialog
                open={Boolean(deletingEvent)}
                onOpenChange={(open) => !open && setDeletingEvent(null)}
            >
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Delete Event</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete &ldquo;{deletingEvent?.name}&rdquo;?
                            This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setDeletingEvent(null)}
                            disabled={isDeleting}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="destructive"
                            onClick={handleConfirmDelete}
                            disabled={isDeleting}
                        >
                            {isDeleting ? 'Deleting...' : 'Confirm Delete'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </section>
    );
}
