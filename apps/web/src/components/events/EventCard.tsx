'use client';

import { Calendar, MapPin, Ticket } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { formatDateTime, formatPrice, isEventPast } from '@/lib/format';
import type { EventItem } from '@/types/event.types';

interface EventCardProps {
    event: EventItem;
    onBook: (event: EventItem) => void;
}

/**
 * Displays a single upcoming event with availability and booking trigger.
 */
export function EventCard({ event, onBook }: EventCardProps) {
    const past = isEventPast(event.dateTime);
    const soldOut = event.availableSeats <= 0;
    const isDisabled = past || soldOut;

    const buttonLabel = past ? 'Event Started' : soldOut ? 'Sold Out' : 'Book';

    return (
        <Card className="flex h-full flex-col justify-between">
            <CardHeader className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                        {event.eventCode}
                    </span>
                    <Badge variant="secondary">{event.category}</Badge>
                </div>
                <CardTitle className="text-lg leading-snug">{event.name}</CardTitle>
                <CardDescription className="line-clamp-2">{event.description}</CardDescription>
            </CardHeader>

            <CardContent className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                    <Calendar className="size-4 shrink-0" />
                    <span>{formatDateTime(event.dateTime)}</span>
                </div>
                <div className="flex items-center gap-2">
                    <MapPin className="size-4 shrink-0" />
                    <span>{event.venue}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Ticket className="size-4 shrink-0" />
                    <span>
                        {event.availableSeats} / {event.totalSeats} seats available
                    </span>
                </div>
            </CardContent>

            <CardFooter className="flex items-center justify-between border-t pt-4">
                <span className="text-base font-semibold text-foreground">
                    {formatPrice(event.price)}
                </span>
                <Button
                    type="button"
                    size="sm"
                    disabled={isDisabled}
                    onClick={() => onBook(event)}
                >
                    {buttonLabel}
                </Button>
            </CardFooter>
        </Card>
    );
}
