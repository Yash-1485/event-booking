/**
 * Centralized, typed public environment configuration for the frontend application.
 */
export const env = {
    get apiUrl(): string {
        return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
    },
};
