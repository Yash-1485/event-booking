import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AuthService } from '../../src/services/auth.service.js';
import { ConflictError, NotFoundError, UnauthorizedError } from '../../src/utils/errors.js';
import { InMemoryUserRepository } from '../fixtures/inMemoryUserRepository.js';

describe('AuthService (Unit)', () => {
    let userRepository: InMemoryUserRepository;
    let authService: AuthService;

    beforeEach(() => {
        userRepository = new InMemoryUserRepository();
        authService = new AuthService(userRepository);
    });

    describe('register', () => {
        it('registers a new user, hashes the password, and returns a sanitized user with JWT', async () => {
            const result = await authService.register({
                name: '  Alice Doe  ',
                email: '  Alice@Example.com ',
                password: 'StrongPassword123!',
            });

            expect(result.user).toEqual({
                id: expect.any(String),
                name: 'Alice Doe',
                email: 'alice@example.com',
                role: 'USER',
                createdAt: expect.any(Date),
            });
            expect(result.user).not.toHaveProperty('passwordHash');

            const stored = await userRepository.findByEmail('alice@example.com');
            expect(stored).not.toBeNull();
            expect(stored!.passwordHash).not.toBe('StrongPassword123!');
            await expect(bcrypt.compare('StrongPassword123!', stored!.passwordHash)).resolves.toBe(
                true,
            );

            const decoded = jwt.verify(result.token, process.env.JWT_SECRET!) as jwt.JwtPayload;
            expect(decoded.sub).toBe(result.user.id);
            expect(decoded.role).toBe('USER');
        });

        it('throws ConflictError when registering an already-used email (case-insensitive)', async () => {
            await authService.register({
                name: 'Alice',
                email: 'alice@example.com',
                password: 'StrongPassword123!',
            });

            await expect(
                authService.register({
                    name: 'Alice Two',
                    email: 'ALICE@example.com',
                    password: 'AnotherPassword123!',
                }),
            ).rejects.toThrow(ConflictError);
        });
    });

    describe('login', () => {
        beforeEach(async () => {
            await authService.register({
                name: 'Bob',
                email: 'bob@example.com',
                password: 'CorrectPassword123!',
            });
        });

        it('authenticates valid credentials and returns sanitized user with JWT', async () => {
            const result = await authService.login({
                email: ' BOB@example.com ',
                password: 'CorrectPassword123!',
            });

            expect(result.user.email).toBe('bob@example.com');
            expect(result.user).not.toHaveProperty('passwordHash');

            const decoded = jwt.verify(result.token, process.env.JWT_SECRET!) as jwt.JwtPayload;
            expect(decoded.sub).toBe(result.user.id);
            expect(decoded.role).toBe('USER');
        });

        it('throws UnauthorizedError when email does not exist', async () => {
            await expect(
                authService.login({
                    email: 'missing@example.com',
                    password: 'CorrectPassword123!',
                }),
            ).rejects.toThrow(UnauthorizedError);
        });

        it('throws UnauthorizedError when password is incorrect', async () => {
            await expect(
                authService.login({
                    email: 'bob@example.com',
                    password: 'WrongPassword!',
                }),
            ).rejects.toThrow(UnauthorizedError);
        });
    });

    describe('getCurrentUser', () => {
        it('returns sanitized user when user exists', async () => {
            const { user: created } = await authService.register({
                name: 'Carol',
                email: 'carol@example.com',
                password: 'StrongPassword123!',
            });

            const fetched = await authService.getCurrentUser(created.id);

            expect(fetched).toEqual(created);
            expect(fetched).not.toHaveProperty('passwordHash');
        });

        it('throws NotFoundError when user does not exist', async () => {
            await expect(authService.getCurrentUser('non-existent-id')).rejects.toThrow(
                NotFoundError,
            );
        });
    });
});
