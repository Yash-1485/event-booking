import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginForm } from '@/components/auth/LoginForm';
import { ApiError } from '@/lib/errors';

const mockLogin = vi.fn();
const mockPush = vi.fn();

vi.mock('@/lib/auth', () => ({
    useAuth: () => ({
        login: mockLogin,
    }),
}));

vi.mock('next/navigation', () => ({
    useRouter: () => ({
        push: mockPush,
    }),
}));

describe('LoginForm', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders email, password inputs, submit button, and register link', () => {
        render(<LoginForm />);

        expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: /register/i })).toHaveAttribute('href', '/register');
    });

    it('shows validation errors and does not submit when fields are invalid', async () => {
        const user = userEvent.setup();
        render(<LoginForm />);

        await user.click(screen.getByRole('button', { name: /sign in/i }));

        expect(screen.getByRole('alert')).toHaveTextContent(/valid email is required/i);
        expect(mockLogin).not.toHaveBeenCalled();
    });

    it('calls login and redirects to home on valid submission', async () => {
        const user = userEvent.setup();
        mockLogin.mockResolvedValue({
            id: 'u1',
            name: 'Demo User',
            email: 'user@example.com',
            role: 'USER',
        });

        render(<LoginForm />);

        await user.type(screen.getByLabelText(/email/i), 'user@example.com');
        await user.type(screen.getByLabelText(/password/i), 'user@123!');
        await user.click(screen.getByRole('button', { name: /sign in/i }));

        await waitFor(() => {
            expect(mockLogin).toHaveBeenCalledWith('user@example.com', 'user@123!');
            expect(mockPush).toHaveBeenCalledWith('/');
        });
    });

    it('displays API error message when login fails', async () => {
        const user = userEvent.setup();
        mockLogin.mockRejectedValue(
            new ApiError(401, 'INVALID_CREDENTIALS', 'Invalid email or password'),
        );

        render(<LoginForm />);

        await user.type(screen.getByLabelText(/email/i), 'user@example.com');
        await user.type(screen.getByLabelText(/password/i), 'wrongpass');
        await user.click(screen.getByRole('button', { name: /sign in/i }));

        expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
        expect(mockPush).not.toHaveBeenCalled();
    });
});
