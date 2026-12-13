'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Button, buttonVariants } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

/**
 * Minimal top navigation bar displaying role-appropriate routes, active tab highlights,
 * theme toggle, and auth actions.
 */
export function Navbar() {
    const pathname = usePathname();
    const { user, isLoading, logout } = useAuth();

    const isEventsActive = pathname === '/' || pathname.startsWith('/events');
    const isBookingsActive = pathname.startsWith('/bookings');
    const isAdminActive = pathname.startsWith('/admin');
    const isLoginActive = pathname === '/login';
    const isRegisterActive = pathname === '/register';

    return (
        <header className="border-b bg-background">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
                <div className="flex items-center gap-6">
                    <Link href="/" className="text-base font-semibold tracking-tight">
                        EventBook
                    </Link>

                    {user && (
                        <nav className="flex items-center gap-1 text-sm">
                            <Link
                                href="/"
                                aria-current={isEventsActive ? 'page' : undefined}
                                className={cn(
                                    'rounded-md px-3 py-1.5 transition-colors',
                                    isEventsActive
                                        ? 'bg-secondary font-medium text-foreground'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                )}
                            >
                                Events
                            </Link>
                            <Link
                                href="/bookings"
                                aria-current={isBookingsActive ? 'page' : undefined}
                                className={cn(
                                    'rounded-md px-3 py-1.5 transition-colors',
                                    isBookingsActive
                                        ? 'bg-secondary font-medium text-foreground'
                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                )}
                            >
                                My Bookings
                            </Link>
                            {user.role === 'ADMIN' && (
                                <Link
                                    href="/admin/events"
                                    aria-current={isAdminActive ? 'page' : undefined}
                                    className={cn(
                                        'rounded-md px-3 py-1.5 transition-colors',
                                        isAdminActive
                                            ? 'bg-secondary font-medium text-foreground'
                                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                    )}
                                >
                                    Admin
                                </Link>
                            )}
                        </nav>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <ThemeToggle />

                    {isLoading ? (
                        <span className="text-xs text-muted-foreground">Loading...</span>
                    ) : user ? (
                        <>
                            <span className="text-sm text-muted-foreground">{user.name}</span>
                            <Button variant="outline" size="sm" onClick={logout}>
                                Logout
                            </Button>
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                aria-current={isLoginActive ? 'page' : undefined}
                                className={buttonVariants({
                                    variant: isLoginActive ? 'default' : 'ghost',
                                    size: 'sm',
                                })}
                            >
                                Sign In
                            </Link>
                            <Link
                                href="/register"
                                aria-current={isRegisterActive ? 'page' : undefined}
                                className={buttonVariants({
                                    variant: isRegisterActive ? 'default' : 'ghost',
                                    size: 'sm',
                                })}
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
}
