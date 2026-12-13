import { beforeEach, describe, expect, it } from 'vitest';
import { clearStoredToken, getStoredToken, setStoredToken } from '@/lib/storage';

describe('storage', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('stores, reads, and clears the auth token in localStorage', () => {
        expect(getStoredToken()).toBeNull();
        setStoredToken('jwt-123');
        expect(getStoredToken()).toBe('jwt-123');
        clearStoredToken();
        expect(getStoredToken()).toBeNull();
    });
});
