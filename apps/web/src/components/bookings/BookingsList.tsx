'use client';

import { Calendar, MapPin, Ticket } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ApiError } from '@/lib/errors';
import { formatDateTime, formatPrice, isEventPast } from '@/lib/format';
import { bookingService } from '@/services/booking.service';
import type { BookingWithEvent } from '@/types/booking.types';

/**
 * Displays the authenticated user's bookings with status badges and cancellation controls.
 */
export function BookingsList() {
    const [bookings, setBookings] = useState<BookingWithEvent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [cancellingId, setCancellingId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const loadBookings = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = await bookingService.getMyBookings();
            setBookings(data.bookings);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Unable to load bookings');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadBookings();
    }, [loadBookings]);

    async function handleCancel(bookingId: string) {
        setError(null);
        setCancellingId(bookingId);
        try {
            const data = await bookingService.cancelBooking(bookingId);
            setBookings((prev) =>
                prev.map((item) =>
                    item.id === bookingId
                        ? { ...data.booking, event: data.booking.event ?? item.event }
                        : item,
                ),
            );
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Unable to cancel booking');
        } finally {
            setCancellingId(null);
        }
    }

    return (
        <section className="space-y-6">
            <div className="space-y-1">
                <h1 className="text-2xl font-semibold tracking-tight">My Bookings</h1>
                <p className="text-sm text-muted-foreground">
                    View your reservations and cancel upcoming confirmed bookings.
                </p>
            </div>

            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {isLoading ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    Loading bookings...
                </p>
            ) : bookings.length === 0 ? (
                <p className="rounded-lg border py-10 text-center text-sm text-muted-foreground">
                    You have no bookings yet.
                </p>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {bookings.map((booking) => {
                        const canCancel =
                            booking.status === 'CONFIRMED' &&
                            !isEventPast(booking.event.dateTime);

                        return (
                            <Card key={booking.id} className="flex flex-col justify-between">
                                <CardHeader className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-mono text-xs text-muted-foreground">
                                            {booking.event.eventCode}
                                        </span>
                                        <Badge
                                            variant={
                                                booking.status === 'CONFIRMED'
                                                    ? 'default'
                                                    : 'secondary'
                                            }
                                        >
                                            {booking.status}
                                        </Badge>
                                    </div>
                                    <CardTitle className="text-lg">{booking.event.name}</CardTitle>
                                </CardHeader>

                                <CardContent className="space-y-2 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <Calendar className="size-4 shrink-0" />
                                        <span>{formatDateTime(booking.event.dateTime)}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin className="size-4 shrink-0" />
                                        <span>{booking.event.venue}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Ticket className="size-4 shrink-0" />
                                        <span>
                                            {booking.tickets}{' '}
                                            {booking.tickets === 1 ? 'ticket' : 'tickets'} · Total{' '}
                                            {formatPrice(booking.totalPrice)}
                                        </span>
                                    </div>
                                </CardContent>

                                <CardFooter className="flex items-center justify-between border-t pt-4">
                                    <span className="text-xs text-muted-foreground">
                                        Booked {formatDateTime(booking.bookedAt)}
                                    </span>
                                    {canCancel && (
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            disabled={cancellingId === booking.id}
                                            onClick={() => handleCancel(booking.id)}
                                        >
                                            {cancellingId === booking.id
                                                ? 'Cancelling...'
                                                : 'Cancel Booking'}
                                        </Button>
                                    )}
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
