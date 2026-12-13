import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { ApiError } from '@/lib/errors';

const mockRegister = vi.fn();
const mockPush = vi.fn();

vi.mock('@/lib/auth', () => ({
    useAuth: () => ({
        register: mockRegister,
    }),
}));

vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: mockPush,
    }),
}));

describe('RegisterForm', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders name, email, password inputs, submit button, and sign in link', () => {
        render(<RegisterForm />);

        expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /sign in/i })).toHaveAttribute('href', '/login');
    });

    it('validates password minimum length of 8 characters', async () => {
        const user = userEvent.setup();
        render(<RegisterForm />);

        await user.type(screen.getByLabelText(/name/i), 'Jane Doe');
        await user.type(screen.getByLabelText(/email/i), 'jane@example.com');
        await user.type(screen.getByLabelText(/password/i), 'short');
        await user.click(screen.getByRole('button', { name: /create account/i }));

        expect(screen.getByRole('alert')).toHaveTextContent(/at least 8 characters/i);
        expect(mockRegister).not.toHaveBeenCalled();
    });

    it('calls register and redirects to home on valid submission', async () => {
        const user = userEvent.setup();
        mockRegister.mockResolvedValue({
            id: 'u2',
            name: 'Jane Doe',
            email: 'jane@example.com',
            role: 'USER',
        });

        render(<RegisterForm />);

        await user.type(screen.getByLabelText(/name/i), 'Jane Doe');
        await user.type(screen.getByLabelText(/email/i), 'jane@example.com');
        await user.type(screen.getByLabelText(/password/i), 'password123');
        await user.click(screen.getByRole('button', { name: /create account/i }));

        await waitFor(() => {
            expect(mockRegister).toHaveBeenCalledWith('Jane Doe', 'jane@example.com', 'password123');
            expect(mockPush).toHaveBeenCalledWith('/');
        });
    });

    it('displays API error message when registration fails', async () => {
        const user = userEvent.setup();
        mockRegister.mockRejectedValue(
            new ApiError(409, 'EMAIL_EXISTS', 'An account with this email already exists'),
        );

        render(<RegisterForm />);

        await user.type(screen.getByLabelText(/name/i), 'Jane Doe');
        await user.type(screen.getByLabelText(/email/i), 'jane@example.com');
        await user.type(screen.getByLabelText(/password/i), 'password123');
        await user.click(screen.getByRole('button', { name: /create account/i }));

        expect(await screen.findByRole('alert')).toHaveTextContent(
            'An account with this email already exists',
        );
        expect(mockPush).not.toHaveBeenCalled();
    });
});
