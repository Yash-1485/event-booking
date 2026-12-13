import { apiRequest } from '@/lib/api';
import type { PaginatedResult } from '@/types/api.types';
import type {
    CreateEventInput,
    EventItem,
    ListEventsParams,
    SearchEventsParams,
    UpdateEventInput,
} from '@/types/event.types';

function buildQueryString(params: Record<string, string | number | undefined>): string {
    const searchParams = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== '') {
            searchParams.set(key, String(value));
        }
    }
    const query = searchParams.toString();
    return query ? `?${query}` : '';
}

export const eventService = {
    listEvents(params: ListEventsParams = {}): Promise<PaginatedResult<EventItem>> {
        const query = buildQueryString({
            page: params.page,
            limit: params.limit,
            category: params.category,
            venue: params.venue,
            search: params.search,
        });
        return apiRequest<PaginatedResult<EventItem>>(`/events${query}`);
    },

    searchEvents(params: SearchEventsParams = {}): Promise<PaginatedResult<EventItem>> {
        const query = buildQueryString({
            page: params.page,
            limit: params.limit,
            name: params.name,
            venue: params.venue,
            category: params.category,
            dateFrom: params.dateFrom,
            dateTo: params.dateTo,
            minPrice: params.minPrice,
            maxPrice: params.maxPrice,
        });
        return apiRequest<PaginatedResult<EventItem>>(`/events/search${query}`);
    },

    getEventById(id: string): Promise<{ event: EventItem }> {
        return apiRequest<{ event: EventItem }>(`/events/${id}`);
    },

    createEvent(input: CreateEventInput): Promise<{ event: EventItem }> {
        return apiRequest<{ event: EventItem }>('/events', {
            method: 'POST',
            body: JSON.stringify(input),
        });
    },

    updateEvent(id: string, input: UpdateEventInput): Promise<{ event: EventItem }> {
        return apiRequest<{ event: EventItem }>(`/events/${id}`, {
            method: 'PUT',
            body: JSON.stringify(input),
        });
    },

    deleteEvent(id: string): Promise<null> {
        return apiRequest<null>(`/events/${id}`, {
            method: 'DELETE',
        });
    },

    addSeats(id: string, seats: number): Promise<{ event: EventItem }> {
        return apiRequest<{ event: EventItem }>(`/events/${id}/add-seats`, {
            method: 'POST',
            body: JSON.stringify({ seats }),
        });
    },
};
