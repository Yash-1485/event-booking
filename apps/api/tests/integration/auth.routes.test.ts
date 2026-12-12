import request from 'supertest';
import app from '../../src/app.js';
import { disconnectDatabase, resetDatabase } from '../fixtures/testDb.js';

describe('Auth Routes (Integration)', () => {
    beforeEach(async () => {
        await resetDatabase();
    });

    afterAll(async () => {
        await disconnectDatabase();
    });

    describe('POST /api/auth/register', () => {
        it('registers a new user and returns 201 with user and token', async () => {
            const response = await request(app).post('/api/auth/register').send({
                name: 'Alice Doe',
                email: 'Alice@Example.com',
                password: 'StrongPassword123!',
            });

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.user).toEqual({
                id: expect.any(String),
                name: 'Alice Doe',
                email: 'alice@example.com',
                role: 'USER',
                createdAt: expect.any(String),
            });
            expect(response.body.data.user).not.toHaveProperty('passwordHash');
            expect(typeof response.body.data.token).toBe('string');
        });

        it('returns 400 with validation details when input validation fails', async () => {
            const response = await request(app).post('/api/auth/register').send({
                name: '',
                email: 'not-an-email',
                password: '123',
            });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.error.code).toBe('VALIDATION_ERROR');
            expect(Array.isArray(response.body.error.details)).toBe(true);
            expect(response.body.error.details.length).toBeGreaterThan(0);
        });

        it('returns 409 when email is already registered', async () => {
            await request(app).post('/api/auth/register').send({
                name: 'Alice',
                email: 'alice@example.com',
                password: 'StrongPassword123!',
            });

            const duplicate = await request(app).post('/api/auth/register').send({
                name: 'Alice Duplicate',
                email: 'ALICE@example.com',
                password: 'AnotherPassword123!',
            });

            expect(duplicate.status).toBe(409);
            expect(duplicate.body.success).toBe(false);
            expect(duplicate.body.error.code).toBe('EMAIL_TAKEN');
        });
    });

    describe('POST /api/auth/login', () => {
        beforeEach(async () => {
            await request(app).post('/api/auth/register').send({
                name: 'Bob',
                email: 'bob@example.com',
                password: 'CorrectPassword123!',
            });
        });

        it('returns 200 with user and token for valid credentials', async () => {
            const response = await request(app).post('/api/auth/login').send({
                email: 'bob@example.com',
                password: 'CorrectPassword123!',
            });

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.user.email).toBe('bob@example.com');
            expect(response.body.data.user).not.toHaveProperty('passwordHash');
            expect(typeof response.body.data.token).toBe('string');
        });

        it('returns 400 when request body is invalid', async () => {
            const response = await request(app).post('/api/auth/login').send({
                email: 'invalid-email',
                password: '',
            });

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
            expect(response.body.error.code).toBe('VALIDATION_ERROR');
        });

        it('returns 401 when password is incorrect', async () => {
            const response = await request(app).post('/api/auth/login').send({
                email: 'bob@example.com',
                password: 'WrongPassword!',
            });

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
            expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
        });
    });

    describe('GET /api/auth/me', () => {
        it('returns 200 with current user when valid Bearer token is provided', async () => {
            const registerRes = await request(app).post('/api/auth/register').send({
                name: 'Carol',
                email: 'carol@example.com',
                password: 'StrongPassword123!',
            });

            const token = registerRes.body.data.token as string;
            const meRes = await request(app)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${token}`);

            expect(meRes.status).toBe(200);
            expect(meRes.body.success).toBe(true);
            expect(meRes.body.data.user).toEqual(registerRes.body.data.user);
        });

        it('returns 401 when Authorization header is missing', async () => {
            const response = await request(app).get('/api/auth/me');
            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });

        it('returns 401 when token is invalid', async () => {
            const response = await request(app)
                .get('/api/auth/me')
                .set('Authorization', 'Bearer invalid.jwt.token');

            expect(response.status).toBe(401);
            expect(response.body.success).toBe(false);
        });
    });
});
