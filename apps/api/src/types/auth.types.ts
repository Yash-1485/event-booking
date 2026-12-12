import type { User, UserRole } from '@prisma/client';

export type SafeUser = Omit<User, 'passwordHash'>;

export interface RegisterInput {
    name: string;
    email: string;
    password: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface CreateUserRecordInput {
    name: string;
    email: string;
    passwordHash: string;
    role?: UserRole;
}

export interface AuthResponse {
    user: SafeUser;
    token: string;
}

export interface JwtPayload {
    sub: string;
    role: UserRole;
}
