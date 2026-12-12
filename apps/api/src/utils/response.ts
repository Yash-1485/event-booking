import type { Response } from 'express';
import type { ErrorDetail, ErrorResponse, SuccessResponse } from '../types/response.types.js';

export function sendSuccessResponse<T>(
    res: Response,
    statusCode: number,
    data: T,
    message?: string,
): void {
    const payload: SuccessResponse<T> = {
        success: true,
        ...(message ? { message } : {}),
        data,
    };
    res.status(statusCode).json(payload);
}

export function sendErrorResponse(
    res: Response,
    statusCode: number,
    code: string,
    message: string,
    details?: ErrorDetail[],
): void {
    const payload: ErrorResponse = {
        success: false,
        error: {
            code,
            message,
            ...(details ? { details } : {}),
        },
    };
    res.status(statusCode).json(payload);
}
