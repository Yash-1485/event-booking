import request from 'supertest';
import app from '../../src/app.js';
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

    describe('GET /api/events & GET /api/events/:id', () => {
        it('lists events with category filter and fetches single event by ID', async () => {
            const { token } = await createAuthenticatedUser('ADMIN');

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

            const listRes = await request(app).get('/api/events?category=CONCERT&page=1&limit=5');
            expect(listRes.status).toBe(200);
            expect(listRes.body.success).toBe(true);
            expect(listRes.body.data.items).toHaveLength(1);
            expect(listRes.body.data.total).toBe(1);

            const eventId = created.body.data.event.id as string;
            const detailRes = await request(app).get(`/api/events/${eventId}`);
            expect(detailRes.status).toBe(200);
            expect(detailRes.body.data.event.id).toBe(eventId);
        });

        it('returns 404 for unknown event ID', async () => {
            const response = await request(app).get('/api/events/non-existent-id');
            expect(response.status).toBe(404);
        });
    });

    describe('PATCH /api/events/:id & DELETE /api/events/:id', () => {
        it('allows ADMIN to update and delete an event', async () => {
            const { token } = await createAuthenticatedUser('ADMIN');

            const created = await request(app)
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

            const eventId = created.body.data.event.id as string;

            const patchRes = await request(app)
                .patch(`/api/events/${eventId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ totalSeats: 40, venue: 'Room B' });

            expect(patchRes.status).toBe(200);
            expect(patchRes.body.data.event.totalSeats).toBe(40);
            expect(patchRes.body.data.event.availableSeats).toBe(40);
            expect(patchRes.body.data.event.venue).toBe('Room B');

            const deleteRes = await request(app)
                .delete(`/api/events/${eventId}`)
                .set('Authorization', `Bearer ${token}`);

            expect(deleteRes.status).toBe(200);

            const getAfterDelete = await request(app).get(`/api/events/${eventId}`);
            expect(getAfterDelete.status).toBe(404);
        });
    });
});
