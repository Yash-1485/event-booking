import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Navbar } from '@/components/layout/Navbar';

const mockUseAuth = vi.fn();
const mockUsePathname = vi.fn();
const mockToggleTheme = vi.fn();

vi.mock('@/lib/auth', () => ({
    useAuth: () => mockUseAuth(),
}));

vi.mock('next/navigation', () => ({
    usePathname: () => mockUsePathname(),
}));

vi.mock('@/lib/theme', () => ({
    useTheme: () => ({
        theme: 'light',
        toggleTheme: mockToggleTheme,
    }),
}));

describe('Navbar', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockUsePathname.mockReturnValue('/');
    });

    it('shows Sign In and Register links when unauthenticated and highlights active auth route', () => {
        mockUseAuth.mockReturnValue({
            user: null,
            isLoading: false,
            logout: vi.fn(),
        });
        mockUsePathname.mockReturnValue('/login');

        render(<Navbar />);

        const signInLink = screen.getByRole('link', { name: /sign in/i });
        const registerLink = screen.getByRole('link', { name: /register/i });

        expect(screen.getByRole('link', { name: /eventbook/i })).toHaveAttribute('href', '/');
        expect(signInLink).toHaveAttribute('href', '/login');
        expect(signInLink).toHaveAttribute('aria-current', 'page');
        expect(registerLink).toHaveAttribute('href', '/register');
        expect(registerLink).not.toHaveAttribute('aria-current');
        expect(screen.queryByRole('link', { name: /my bookings/i })).not.toBeInTheDocument();
        expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
    });

    it('highlights Register when on /register', () => {
        mockUseAuth.mockReturnValue({
            user: null,
            isLoading: false,
            logout: vi.fn(),
        });
        mockUsePathname.mockReturnValue('/register');

        render(<Navbar />);

        expect(screen.getByRole('link', { name: /register/i })).toHaveAttribute(
            'aria-current',
            'page',
        );
        expect(screen.getByRole('link', { name: /sign in/i })).not.toHaveAttribute('aria-current');
    });

    it('shows Events, My Bookings, highlights active tab, and calls Logout for USER', async () => {
        const user = userEvent.setup();
        const logout = vi.fn();
        mockUseAuth.mockReturnValue({
            user: { id: 'u1', name: 'Demo User', email: 'user@example.com', role: 'USER' },
            isLoading: false,
            logout,
        });
        mockUsePathname.mockReturnValue('/bookings');

        render(<Navbar />);

        expect(screen.getByRole('link', { name: /events/i })).toHaveAttribute('href', '/');
        expect(screen.getByRole('link', { name: /events/i })).not.toHaveAttribute('aria-current');
        expect(screen.getByRole('link', { name: /my bookings/i })).toHaveAttribute(
            'href',
            '/bookings',
        );
        expect(screen.getByRole('link', { name: /my bookings/i })).toHaveAttribute(
            'aria-current',
            'page',
        );
        expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
        expect(screen.getByText(/demo user/i)).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: /logout/i }));
        expect(logout).toHaveBeenCalledTimes(1);
    });

    it('shows Admin link when authenticated user has ADMIN role', () => {
        mockUseAuth.mockReturnValue({
            user: { id: 'a1', name: 'Admin User', email: 'admin@example.com', role: 'ADMIN' },
            isLoading: false,
            logout: vi.fn(),
        });
        mockUsePathname.mockReturnValue('/admin/events');

        render(<Navbar />);

        const adminLink = screen.getByRole('link', { name: /admin/i });
        expect(adminLink).toHaveAttribute('href', '/admin/events');
        expect(adminLink).toHaveAttribute('aria-current', 'page');
    });

    it('renders theme toggle button and calls toggleTheme when clicked', async () => {
        const user = userEvent.setup();
        mockUseAuth.mockReturnValue({
            user: null,
            isLoading: false,
            logout: vi.fn(),
        });

        render(<Navbar />);

        await user.click(screen.getByRole('button', { name: /toggle theme/i }));
        expect(mockToggleTheme).toHaveBeenCalledTimes(1);
    });
});
