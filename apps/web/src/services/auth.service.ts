import { apiRequest } from '@/lib/api';
import type { AuthResponse, LoginInput, RegisterInput, User } from '@/types/auth.types';

export const authService = {
    login(input: LoginInput): Promise<AuthResponse> {
        return apiRequest<AuthResponse>('/auth/login', {
            method: 'POST',
            body: JSON.stringify(input),
        });
    },

    register(input: RegisterInput): Promise<AuthResponse> {
        return apiRequest<AuthResponse>('/auth/register', {
            method: 'POST',
            body: JSON.stringify(input),
        });
    },

    getCurrentUser(): Promise<{ user: User }> {
        return apiRequest<{ user: User }>('/auth/me');
    },
};
