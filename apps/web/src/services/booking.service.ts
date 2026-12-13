import { apiRequest } from '@/lib/api';
import type { BookingWithEvent } from '@/types/booking.types';

export const bookingService = {
    bookEvent(eventId: string, tickets: number): Promise<{ booking: BookingWithEvent }> {
        return apiRequest<{ booking: BookingWithEvent }>(`/events/${eventId}/book`, {
            method: 'POST',
            body: JSON.stringify({ tickets }),
        });
    },

    getMyBookings(): Promise<{ bookings: BookingWithEvent[] }> {
        return apiRequest<{ bookings: BookingWithEvent[] }>('/bookings/me');
    },

    cancelBooking(bookingId: string): Promise<{ booking: BookingWithEvent }> {
        return apiRequest<{ booking: BookingWithEvent }>(`/bookings/${bookingId}/cancel`, {
            method: 'POST',
        });
    },
};
