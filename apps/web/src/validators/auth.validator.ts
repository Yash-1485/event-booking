import type { LoginInput, RegisterInput } from '@/types/auth.types';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginInput(input: LoginInput): string | null {
    if (!EMAIL_PATTERN.test(input.email.trim())) {
        return 'Valid email is required';
    }
    if (!input.password) {
        return 'Password is required';
    }
    return null;
}

export function validateRegisterInput(input: RegisterInput): string | null {
    if (!input.name.trim()) {
        return 'Name is required';
    }
    if (input.name.trim().length > 100) {
        return 'Name is too long';
    }
    if (!EMAIL_PATTERN.test(input.email.trim())) {
        return 'Valid email is required';
    }
    if (input.password.length < 8) {
        return 'Password must be at least 8 characters';
    }
    return null;
}
