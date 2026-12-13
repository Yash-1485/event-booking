import type { ApiErrorDetail } from '@/types/api.types';

/**
 * Typed API error thrown when the backend returns a failure envelope or an unexpected HTTP error.
 */
export class ApiError extends Error {
    readonly status: number;
    readonly code: string;
    readonly details?: ApiErrorDetail[];

    constructor(status: number, code: string, message: string, details?: ApiErrorDetail[]) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.code = code;
        this.details = details;
    }
}
