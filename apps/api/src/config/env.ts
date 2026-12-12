import dotenv from 'dotenv';

dotenv.config();

/**
 * Centralized, typed application configuration shared across all modules.
 */
export const env = {
    get nodeEnv(): string {
        return process.env.NODE_ENV || 'development';
    },
    get port(): number {
        return Number(process.env.PORT || 4000);
    },
    get corsOrigin(): string {
        return process.env.CORS_ORIGIN || 'http://localhost:3000';
    },
    get databaseUrl(): string {
        return process.env.DATABASE_URL || '';
    },
    get jwtSecret(): string {
        const secret = process.env.JWT_SECRET;
        if (!secret) {
            throw new Error('JWT_SECRET environment variable is not defined');
        }
        return secret;
    },
    get jwtExpiresIn(): string {
        return process.env.JWT_EXPIRES_IN || '7d';
    },
    get bcryptSaltRounds(): number {
        return Number(process.env.BCRYPT_SALT_ROUNDS || 10);
    },
};
