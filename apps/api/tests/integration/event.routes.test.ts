import request from 'supertest';
import app from '../../src/app.js';
import { prisma } from '../../src/config/prisma.js';
import { createAuthenticatedUser } from '../fixtures/authHelper.js';
import { disconnectDatabase, resetDatabase } from '../fixtures/testDb.js';

describe('Event Routes (Integration)', () => {
    const futureDateIso = (daysAhead = 14) =>
        new Date(Date.now() + daysAhead * 86_400_000).toISOString();

    beforeEach(async () => {
        await resetDatabase();
    });

    afterAll(async () => {
        await disconnectDatabase();
    });

    describe('POST /api/events', () => {
        const validPayload = () => ({
            eventCode: 'CONF-2027-01',
            name: 'TypeScript Summit',
            venue: 'Tech Convention Center',
            category: 'CONFERENCE',
            description: 'Deep-dive sessions on TypeScript and PostgreSQL.',
            dateTime: futureDateIso(14),
            price: 129.5,
            totalSeats: 150,
        });

        it('allows ADMIN to create an event and returns 201', async () => {
            const { token } = await createAuthenticatedUser('ADMIN');

            const response = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${token}`)
                .send(validPayload());

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.event.eventCode).toBe('CONF-2027-01');
            expect(response.body.data.event.availableSeats).toBe(150);
        });

        it('returns 401 when unauthenticated', async () => {
            const response = await request(app).post('/api/events').send(validPayload());
            expect(response.status).toBe(401);
        });

        it('returns 403 when authenticated as USER', async () => {
            const { token } = await createAuthenticatedUser('USER');

            const response = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${token}`)
                .send(validPayload());

            expect(response.status).toBe(403);
        });

        it('returns 400 when validation fails', async () => {
            const { token } = await createAuthenticatedUser('ADMIN');

            const response = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${token}`)
                .send({ eventCode: '', totalSeats: -5 });

            expect(response.status).toBe(400);
            expect(response.body.error.code).toBe('VALIDATION_ERROR');
        });

        it('returns 409 when eventCode already exists', async () => {
            const { token } = await createAuthenticatedUser('ADMIN');

            await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${token}`)
                .send(validPayload());

            const duplicate = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${token}`)
                .send(validPayload());

            expect(duplicate.status).toBe(409);
            expect(duplicate.body.error.code).toBe('EVENT_CODE_EXISTS');
        });
    });

    describe('GET /api/events, GET /api/events/search & GET /api/events/:id', () => {
        it('returns 401 when unauthenticated on GET /api/events and GET /api/events/search', async () => {
            const listRes = await request(app).get('/api/events');
            expect(listRes.status).toBe(401);

            const searchRes = await request(app).get('/api/events/search');
            expect(searchRes.status).toBe(401);
        });

        it('lists only upcoming events when authenticated and fetches single event by ID', async () => {
            const { token } = await createAuthenticatedUser('ADMIN');

            await prisma.event.create({
                data: {
                    eventCode: 'PAST-01',
                    name: 'Past Event',
                    venue: 'Old Hall',
                    category: 'CONCERT',
                    description: 'Ended',
                    dateTime: new Date(Date.now() - 86_400_000),
                    price: 25,
                    totalSeats: 50,
                    availableSeats: 50,
                },
            });

            const created = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    eventCode: 'CONC-1',
                    name: 'Indie Rock Night',
                    venue: 'City Amphitheater',
                    category: 'CONCERT',
                    description: 'Live music',
                    dateTime: futureDateIso(10),
                    price: 59.5,
                    totalSeats: 200,
                });

            const listRes = await request(app)
                .get('/api/events?category=CONCERT&page=1&limit=5')
                .set('Authorization', `Bearer ${token}`);

            expect(listRes.status).toBe(200);
            expect(listRes.body.success).toBe(true);
            expect(listRes.body.data.items).toHaveLength(1);
            expect(listRes.body.data.items[0].eventCode).toBe('CONC-1');

            const eventId = created.body.data.event.id as string;
            const detailRes = await request(app)
                .get(`/api/events/${eventId}`)
                .set('Authorization', `Bearer ${token}`);
            expect(detailRes.status).toBe(200);
            expect(detailRes.body.data.event.id).toBe(eventId);
        });

        it('searches events by name, venue, category, date range, and price range', async () => {
            const { token } = await createAuthenticatedUser('ADMIN');

            await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    eventCode: 'CONF-SEARCH-1',
                    name: 'TypeScript Conf',
                    venue: 'Tech Hub',
                    category: 'CONFERENCE',
                    description: 'TS',
                    dateTime: futureDateIso(5),
                    price: 100,
                    totalSeats: 100,
                });

            await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    eventCode: 'CONC-SEARCH-2',
                    name: 'Jazz Evening',
                    venue: 'Blue Note',
                    category: 'CONCERT',
                    description: 'Jazz',
                    dateTime: futureDateIso(20),
                    price: 40,
                    totalSeats: 100,
                });

            const res = await request(app)
                .get(
                    `/api/events/search?name=TypeScript&category=CONFERENCE&minPrice=80&maxPrice=150&dateFrom=${encodeURIComponent(futureDateIso(1))}&dateTo=${encodeURIComponent(futureDateIso(10))}`,
                )
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(res.body.data.items).toHaveLength(1);
            expect(res.body.data.items[0].eventCode).toBe('CONF-SEARCH-1');

            const invalidRange = await request(app)
                .get('/api/events/search?minPrice=200&maxPrice=50')
                .set('Authorization', `Bearer ${token}`);
            expect(invalidRange.status).toBe(400);
        });

        it('returns 404 for unknown event ID', async () => {
            const { token } = await createAuthenticatedUser('USER');
            const response = await request(app)
                .get('/api/events/non-existent-id')
                .set('Authorization', `Bearer ${token}`);
            expect(response.status).toBe(404);
        });
    });

    describe('PUT /api/events/:id, POST /api/events/:id/add-seats & DELETE /api/events/:id', () => {
        it('allows ADMIN to update via PUT (enforcing unique eventCode), add seats, and delete', async () => {
            const { token } = await createAuthenticatedUser('ADMIN');

            const first = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    eventCode: 'WORK-1',
                    name: 'TDD Workshop',
                    venue: 'Room A',
                    category: 'WORKSHOP',
                    description: 'Hands-on',
                    dateTime: futureDateIso(7),
                    price: 40,
                    totalSeats: 30,
                });

            const second = await request(app)
                .post('/api/events')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    eventCode: 'WORK-2',
                    name: 'Clean Code Workshop',
                    venue: 'Room C',
                    category: 'WORKSHOP',
                    description: 'Clean code',
                    dateTime: futureDateIso(9),
                    price: 45,
                    totalSeats: 20,
                });

            const eventId = first.body.data.event.id as string;

            const putRes = await request(app)
                .put(`/api/events/${eventId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ totalSeats: 40, venue: 'Room B', eventCode: 'WORK-1-UPDATED' });

            expect(putRes.status).toBe(200);
            expect(putRes.body.data.event.eventCode).toBe('WORK-1-UPDATED');
            expect(putRes.body.data.event.totalSeats).toBe(40);
            expect(putRes.body.data.event.availableSeats).toBe(40);
            expect(putRes.body.data.event.venue).toBe('Room B');

            const duplicateCodeRes = await request(app)
                .put(`/api/events/${second.body.data.event.id}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ eventCode: 'work-1-updated' });

            expect(duplicateCodeRes.status).toBe(409);
            expect(duplicateCodeRes.body.error.code).toBe('EVENT_CODE_EXISTS');

            const addSeatsRes = await request(app)
                .post(`/api/events/${eventId}/add-seats`)
                .set('Authorization', `Bearer ${token}`)
                .send({ seats: 50 });

            expect(addSeatsRes.status).toBe(200);
            expect(addSeatsRes.body.data.event.totalSeats).toBe(90);
            expect(addSeatsRes.body.data.event.availableSeats).toBe(90);

            const deleteRes = await request(app)
                .delete(`/api/events/${eventId}`)
                .set('Authorization', `Bearer ${token}`);

            expect(deleteRes.status).toBe(200);

            const getAfterDelete = await request(app)
                .get(`/api/events/${eventId}`)
                .set('Authorization', `Bearer ${token}`);
            expect(getAfterDelete.status).toBe(404);
        });

        it('returns 403 when non-admin USER tries to add seats', async () => {
            const { token } = await createAuthenticatedUser('USER');
            const response = await request(app)
                .post('/api/events/some-id/add-seats')
                .set('Authorization', `Bearer ${token}`)
                .send({ seats: 10 });

            expect(response.status).toBe(403);
        });
    });

    describe('POST /api/events/:id/book', () => {
        it('books tickets for an upcoming event and decrements availableSeats', async () => {
            const { token } = await createAuthenticatedUser('USER');
            const event = await prisma.event.create({
                data: {
                    eventCode: 'BOOK-EVT-1',
                    name: 'Bookable Event',
                    venue: 'Hall',
                    category: 'CONFERENCE',
                    description: 'Desc',
                    dateTime: new Date(Date.now() + 10 * 86_400_000),
                    price: 60,
                    totalSeats: 10,
                    availableSeats: 10,
                },
            });

            const res = await request(app)
                .post(`/api/events/${event.id}/book`)
                .set('Authorization', `Bearer ${token}`)
                .send({ tickets: 2 });

            expect(res.status).toBe(201);
            expect(res.body.success).toBe(true);
            expect(res.body.data.booking.tickets).toBe(2);
            expect(Number(res.body.data.booking.totalPrice)).toBe(120);

            const updated = await prisma.event.findUnique({ where: { id: event.id } });
            expect(updated?.availableSeats).toBe(8);
        });
    });
});
