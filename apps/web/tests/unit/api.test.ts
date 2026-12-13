import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiRequest } from '@/lib/api';
import { ApiError } from '@/lib/errors';
import { setStoredToken } from '@/lib/storage';

describe('api client', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.restoreAllMocks();
    });

    it('attaches Authorization Bearer header when token exists and unwraps success data', async () => {
        setStoredToken('test-token');
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({
                success: true,
                data: { items: [{ id: '1', name: 'Summit' }] },
            }),
        });
        vi.stubGlobal('fetch', fetchMock);

        const result = await apiRequest<{ items: Array<{ id: string; name: string }> }>('/events');

        expect(result).toEqual({ items: [{ id: '1', name: 'Summit' }] });
        expect(fetchMock).toHaveBeenCalledTimes(1);
        const [url, options] = fetchMock.mock.calls[0];
        expect(url).toMatch(/\/events$/);
        expect((options.headers as Record<string, string>).Authorization).toBe('Bearer test-token');
    });

    it('omits Authorization header when no token is stored', async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({
                success: true,
                data: { token: 'abc' },
            }),
        });
        vi.stubGlobal('fetch', fetchMock);

        await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email: 'a@b.com', password: 'password123' }),
        });

        const [, options] = fetchMock.mock.calls[0];
        expect((options.headers as Record<string, string>).Authorization).toBeUndefined();
    });

    it('throws ApiError with backend code and message on error response', async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: false,
            status: 400,
            json: async () => ({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Invalid input',
                    details: [{ field: 'email', message: 'Valid email is required' }],
                },
            }),
        });
        vi.stubGlobal('fetch', fetchMock);

        await expect(apiRequest('/auth/register', { method: 'POST' })).rejects.toMatchObject({
            name: 'ApiError',
            status: 400,
            code: 'VALIDATION_ERROR',
            message: 'Invalid input',
            details: [{ field: 'email', message: 'Valid email is required' }],
        });
    });

    it('throws ApiError instance on unexpected non-JSON failure', async () => {
        const fetchMock = vi.fn().mockResolvedValue({
            ok: false,
            status: 502,
            json: async () => {
                throw new Error('Invalid JSON');
            },
        });
        vi.stubGlobal('fetch', fetchMock);

        await expect(apiRequest('/events')).rejects.toBeInstanceOf(ApiError);
    });
});
