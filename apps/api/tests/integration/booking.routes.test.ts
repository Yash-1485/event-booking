import request from 'supertest';
import app from '../../src/app.js';
import { prisma } from '../../src/config/prisma.js';
import { createAuthenticatedUser } from '../fixtures/authHelper.js';
import { disconnectDatabase, resetDatabase } from '../fixtures/testDb.js';

describe('Booking Routes (Integration)', () => {
    const futureDate = (daysAhead = 10) => new Date(Date.now() + daysAhead * 86_400_000);

    beforeEach(async () => {
        await resetDatabase();
    });

    afterAll(async () => {
        await disconnectDatabase();
    });

    async function seedEvent(totalSeats = 10, price = 50) {
        return prisma.event.create({
            data: {
                eventCode: `EVT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                name: 'Sample Event',
                venue: 'Main Hall',
                category: 'CONFERENCE',
                description: 'Event description',
                dateTime: futureDate(10),
                price,
                totalSeats,
                availableSeats: totalSeats,
            },
        });
    }

    describe('POST /api/events/:id/book', () => {
        it('creates a booking, decrements availableSeats atomically, and returns 201', async () => {
            const { token } = await createAuthenticatedUser('USER');
            const event = await seedEvent(10, 75);

            const response = await request(app)
                .post(`/api/events/${event.id}/book`)
                .set('Authorization', `Bearer ${token}`)
                .send({ tickets: 3 });

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.booking.tickets).toBe(3);
            expect(Number(response.body.data.booking.totalPrice)).toBe(225);
            expect(response.body.data.booking.status).toBe('CONFIRMED');

            const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
            expect(updatedEvent?.availableSeats).toBe(7);
        });

        it('returns 401 when unauthenticated', async () => {
            const response = await request(app)
                .post('/api/events/evt_1/book')
                .send({ tickets: 1 });

            expect(response.status).toBe(401);
        });

        it('returns 409 when insufficient seats remain', async () => {
            const { token } = await createAuthenticatedUser('USER');
            const event = await seedEvent(2, 50);

            const response = await request(app)
                .post(`/api/events/${event.id}/book`)
                .set('Authorization', `Bearer ${token}`)
                .send({ tickets: 5 });

            expect(response.status).toBe(409);
            expect(response.body.error.code).toBe('INSUFFICIENT_SEATS');
        });
    });

    describe('GET /api/bookings/me & GET /api/bookings/:id', () => {
        it('lists current user bookings with event summary and enforces ownership on :id', async () => {
            const user1 = await createAuthenticatedUser('USER', 'user1@test.local');
            const user2 = await createAuthenticatedUser('USER', 'user2@test.local');
            const event = await seedEvent(10, 40);

            const createRes = await request(app)
                .post(`/api/events/${event.id}/book`)
                .set('Authorization', `Bearer ${user1.token}`)
                .send({ tickets: 2 });

            const bookingId = createRes.body.data.booking.id as string;

            const myBookingsRes = await request(app)
                .get('/api/bookings/me')
                .set('Authorization', `Bearer ${user1.token}`);

            expect(myBookingsRes.status).toBe(200);
            expect(myBookingsRes.body.data.bookings).toHaveLength(1);
            expect(myBookingsRes.body.data.bookings[0].event.id).toBe(event.id);

            const forbiddenRes = await request(app)
                .get(`/api/bookings/${bookingId}`)
                .set('Authorization', `Bearer ${user2.token}`);

            expect(forbiddenRes.status).toBe(403);
        });
    });

    describe('POST /api/bookings/:id/cancel', () => {
        it('cancels booking, restores availableSeats, and rejects duplicate cancellation', async () => {
            const { token } = await createAuthenticatedUser('USER');
            const event = await seedEvent(10, 50);

            const createRes = await request(app)
                .post(`/api/events/${event.id}/book`)
                .set('Authorization', `Bearer ${token}`)
                .send({ tickets: 4 });

            const bookingId = createRes.body.data.booking.id as string;

            const cancelRes = await request(app)
                .post(`/api/bookings/${bookingId}/cancel`)
                .set('Authorization', `Bearer ${token}`);

            expect(cancelRes.status).toBe(200);
            expect(cancelRes.body.data.booking.status).toBe('CANCELLED');

            const updatedEvent = await prisma.event.findUnique({ where: { id: event.id } });
            expect(updatedEvent?.availableSeats).toBe(10);

            const secondCancel = await request(app)
                .post(`/api/bookings/${bookingId}/cancel`)
                .set('Authorization', `Bearer ${token}`);

            expect(secondCancel.status).toBe(409);
            expect(secondCancel.body.error.code).toBe('BOOKING_ALREADY_CANCELLED');
        });

        it('returns 400 when cancelling after the event has started', async () => {
            const { token } = await createAuthenticatedUser('USER');
            const event = await seedEvent(10, 50);

            const createRes = await request(app)
                .post(`/api/events/${event.id}/book`)
                .set('Authorization', `Bearer ${token}`)
                .send({ tickets: 2 });

            const bookingId = createRes.body.data.booking.id as string;

            await prisma.event.update({
                where: { id: event.id },
                data: { dateTime: new Date(Date.now() - 60_000) },
            });

            const cancelRes = await request(app)
                .post(`/api/bookings/${bookingId}/cancel`)
                .set('Authorization', `Bearer ${token}`);

            expect(cancelRes.status).toBe(400);
            expect(cancelRes.body.error.code).toBe('EVENT_ALREADY_STARTED');
        });
    });
});
