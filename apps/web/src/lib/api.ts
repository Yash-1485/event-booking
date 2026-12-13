import { env } from '@/config/env';
import { ApiError } from '@/lib/errors';
import { getStoredToken } from '@/lib/storage';
import type { ApiErrorEnvelope, ApiSuccessEnvelope } from '@/types/api.types';

/**
 * Executes a JSON request against the backend API, attaching the stored JWT if present
 * and unwrapping the standard `{ success, data }` envelope.
 */
export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
    const token = getStoredToken();
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(init.headers as Record<string, string> | undefined),
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${env.apiUrl}${path}`, {
        ...init,
        headers,
    });

    let payload: ApiSuccessEnvelope<T> | ApiErrorEnvelope;
    try {
        payload = (await response.json()) as ApiSuccessEnvelope<T> | ApiErrorEnvelope;
    } catch {
        throw new ApiError(
            response.status,
            'NETWORK_OR_PARSE_ERROR',
            'Unable to parse server response',
        );
    }

    if (!response.ok || !payload.success) {
        const errorInfo = !payload.success ? payload.error : undefined;
        throw new ApiError(
            response.status,
            errorInfo?.code || 'REQUEST_FAILED',
            errorInfo?.message || 'Request failed',
            errorInfo?.details,
        );
    }

    return payload.data;
}
