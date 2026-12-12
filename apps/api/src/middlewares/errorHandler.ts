import { Prisma } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';
import { sendErrorResponse } from '../utils/response.js';

const PRISMA_ERROR_MAP: Record<string, { status: number; code: string; message: string }> = {
    P2002: {
        status: 409,
        code: 'UNIQUE_CONSTRAINT_VIOLATION',
        message: 'A record with this unique value already exists',
    },
    P2025: {
        status: 404,
        code: 'RECORD_NOT_FOUND',
        message: 'Requested record was not found',
    },
};

/**
 * Centralized Express error-handling middleware shared across all API modules.
 */
export function errorHandler(
    err: unknown,
    _req: Request,
    res: Response,
    _next: NextFunction,
): void {
    if (err instanceof AppError) {
        sendErrorResponse(res, err.statusCode, err.code, err.message, err.details);
        return;
    }

    if (err instanceof Prisma.PrismaClientKnownRequestError && PRISMA_ERROR_MAP[err.code]) {
        const mapped = PRISMA_ERROR_MAP[err.code];
        sendErrorResponse(res, mapped.status, mapped.code, mapped.message);
        return;
    }

    if (env.nodeEnv !== 'test') {
        console.error(err);
    }

    sendErrorResponse(res, 500, 'INTERNAL_SERVER_ERROR', 'An unexpected error occurred');
}
