'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { clearStoredToken, getStoredToken, setStoredToken } from '@/lib/storage';
import { authService } from '@/services/auth.service';
import type { User } from '@/types/auth.types';

interface AuthContextValue {
    user: User | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<User>;
    register: (name: string, email: string, password: string) => Promise<User>;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/**
 * Provides authenticated user state and auth actions hydrated from persisted JWT.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const refreshUser = useCallback(async () => {
        const token = getStoredToken();
        if (!token) {
            setUser(null);
            setIsLoading(false);
            return;
        }

        try {
            const data = await authService.getCurrentUser();
            setUser(data.user);
        } catch {
            clearStoredToken();
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        void refreshUser();
    }, [refreshUser]);

    const login = useCallback(async (email: string, password: string): Promise<User> => {
        const data = await authService.login({ email, password });
        setStoredToken(data.token);
        setUser(data.user);
        return data.user;
    }, []);

    const register = useCallback(
        async (name: string, email: string, password: string): Promise<User> => {
            const data = await authService.register({ name, email, password });
            setStoredToken(data.token);
            setUser(data.user);
            return data.user;
        },
        [],
    );

    const logout = useCallback(() => {
        clearStoredToken();
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, isLoading, login, register, logout, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
