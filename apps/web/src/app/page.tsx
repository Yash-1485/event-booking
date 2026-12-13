'use client';

import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';

export default function HomePage() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return <p className="text-sm text-muted-foreground">Loading...</p>;
    }

    if (!user) {
        return (
            <Card className="mx-auto mt-10 max-w-lg">
                <CardHeader>
                    <CardTitle>Welcome to EventBook</CardTitle>
                    <CardDescription>
                        Sign in or create an account to browse upcoming events and book tickets.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex gap-3">
                    <Link href="/login" className={buttonVariants({ size: 'sm' })}>
                        Sign In
                    </Link>
                    <Link
                        href="/register"
                        className={buttonVariants({ variant: 'outline', size: 'sm' })}
                    >
                        Register
                    </Link>
                </CardContent>
            </Card>
        );
    }

    return (
        <section className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">Upcoming Events</h1>
            <p className="text-sm text-muted-foreground">
                Events listing, search, filters, and pagination will be added in Part 3.
            </p>
        </section>
    );
}
