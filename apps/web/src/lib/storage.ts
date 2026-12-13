const TOKEN_STORAGE_KEY = 'eventbook_token';

/**
 * Reads the persisted JWT token from browser localStorage (returns null on SSR).
 */
export function getStoredToken(): string | null {
    if (typeof window === 'undefined') {
        return null;
    }
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

/**
 * Persists the JWT token in browser localStorage.
 */
export function setStoredToken(token: string): void {
    if (typeof window !== 'undefined') {
        window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
}

/**
 * Removes the persisted JWT token from browser localStorage.
 */
export function clearStoredToken(): void {
    if (typeof window !== 'undefined') {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
}
