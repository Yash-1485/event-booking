'use client';

import { SlidersHorizontal, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { BookEventDialog } from '@/components/bookings/BookEventDialog';
import { Pagination } from '@/components/common/Pagination';
import { EventCard } from '@/components/events/EventCard';
import {
    EventFilters,
    INITIAL_EVENT_FILTERS,
    type EventFilterValues,
} from '@/components/events/EventFilters';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/lib/errors';
import { eventService } from '@/services/event.service';
import type { EventItem, ListEventsParams, SearchEventsParams } from '@/types/event.types';

const PAGE_LIMIT = 9;

interface EventsDashboardProps {
    onBookEvent?: (event: EventItem) => void;
    refreshKey?: number;
}

function hasAdvancedFilters(filters: EventFilterValues): boolean {
    return Boolean(filters.minPrice || filters.maxPrice || filters.dateFrom || filters.dateTo);
}

function hasAnyActiveFilter(filters: EventFilterValues): boolean {
    return Boolean(
        filters.search.trim() ||
            filters.venue.trim() ||
            filters.category !== 'ALL' ||
            hasAdvancedFilters(filters),
    );
}

/**
 * Displays the searchable, filterable, paginated list of upcoming events with a toggleable filter sidebar.
 */
export function EventsDashboard({ onBookEvent, refreshKey = 0 }: EventsDashboardProps) {
    const [draftFilters, setDraftFilters] = useState<EventFilterValues>(INITIAL_EVENT_FILTERS);
    const [appliedFilters, setAppliedFilters] = useState<EventFilterValues>(INITIAL_EVENT_FILTERS);
    const [isFiltersOpen, setIsFiltersOpen] = useState(false);
    const [page, setPage] = useState(1);

    const [events, setEvents] = useState<EventItem[]>([]);
    const [totalPages, setTotalPages] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

    const fetchEvents = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const category =
                appliedFilters.category !== 'ALL' ? appliedFilters.category : undefined;
            const venue = appliedFilters.venue.trim() || undefined;
            const keyword = appliedFilters.search.trim() || undefined;

            const result = hasAdvancedFilters(appliedFilters)
                ? await eventService.searchEvents({
                      page,
                      limit: PAGE_LIMIT,
                      ...(keyword ? { name: keyword } : {}),
                      ...(venue ? { venue } : {}),
                      ...(category ? { category } : {}),
                      ...(appliedFilters.minPrice !== ''
                          ? { minPrice: Number(appliedFilters.minPrice) }
                          : {}),
                      ...(appliedFilters.maxPrice !== ''
                          ? { maxPrice: Number(appliedFilters.maxPrice) }
                          : {}),
                      ...(appliedFilters.dateFrom
                          ? {
                                dateFrom: new Date(
                                    `${appliedFilters.dateFrom}T00:00:00.000Z`,
                                ).toISOString(),
                            }
                          : {}),
                      ...(appliedFilters.dateTo
                          ? {
                                dateTo: new Date(
                                    `${appliedFilters.dateTo}T23:59:59.999Z`,
                                ).toISOString(),
                            }
                          : {}),
                  } satisfies SearchEventsParams)
                : await eventService.listEvents({
                      page,
                      limit: PAGE_LIMIT,
                      ...(keyword ? { search: keyword } : {}),
                      ...(venue ? { venue } : {}),
                      ...(category ? { category } : {}),
                  } satisfies ListEventsParams);

            setEvents(result.items);
            setTotalPages(result.totalPages || 1);
        } catch (err) {
            setError(err instanceof ApiError ? err.message : 'Unable to load events');
        } finally {
            setIsLoading(false);
        }
    }, [appliedFilters, page]);

    useEffect(() => {
        void fetchEvents();
    }, [fetchEvents, refreshKey]);

    function handleApplyFilters() {
        setPage(1);
        setAppliedFilters(draftFilters);
        setIsFiltersOpen(false);
    }

    function handleResetFilters() {
        setDraftFilters(INITIAL_EVENT_FILTERS);
        setAppliedFilters(INITIAL_EVENT_FILTERS);
        setPage(1);
        setIsFiltersOpen(false);
    }

    const activeFilters = hasAnyActiveFilter(appliedFilters);

    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">Upcoming Events</h1>
                    <p className="text-sm text-muted-foreground">
                        Browse, filter, and book tickets for upcoming events.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    {activeFilters && (
                        <Button type="button" variant="ghost" onClick={handleResetFilters}>
                            <X className="size-4" />
                            Clear All
                        </Button>
                    )}
                    <Button
                        type="button"
                        variant={isFiltersOpen ? 'secondary' : 'outline'}
                        onClick={() => setIsFiltersOpen((prev) => !prev)}
                        aria-expanded={isFiltersOpen}
                    >
                        <SlidersHorizontal className="size-4" />
                        Filters
                    </Button>
                </div>
            </div>

            {isFiltersOpen && (
                <EventFilters
                    values={draftFilters}
                    onChange={setDraftFilters}
                    onApply={handleApplyFilters}
                    onReset={handleResetFilters}
                />
            )}

            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {isLoading ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                    Loading events...
                </p>
            ) : events.length === 0 ? (
                <p className="rounded-lg border py-10 text-center text-sm text-muted-foreground">
                    No upcoming events found.
                </p>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {events.map((evt) => (
                        <EventCard
                            key={evt.id}
                            event={evt}
                            onBook={(selected) => {
                                if (onBookEvent) {
                                    onBookEvent(selected);
                                } else {
                                    setSelectedEvent(selected);
                                }
                            }}
                        />
                    ))}
                </div>
            )}

            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

            <BookEventDialog
                event={selectedEvent}
                onClose={() => setSelectedEvent(null)}
                onBooked={() => void fetchEvents()}
            />
        </section>
    );
}
