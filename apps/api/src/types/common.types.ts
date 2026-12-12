import type { UserRole } from '@prisma/client';

/**
 * Authenticated user context attached to Express requests after JWT verification.
 */
export interface AuthUser {
    userId: string;
    role: UserRole;
}

/**
 * Shared pagination query parameters for list endpoints (Events, Bookings, etc.).
 */
export interface PaginationQuery {
    page?: number;
    limit?: number;
}

/**
 * Shared paginated response wrapper for list endpoints.
 */
export interface PaginatedResult<T> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}
