'use client';

import Link from 'next/link';
import { EventsDashboard } from '@/components/events/EventsDashboard';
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

    return <EventsDashboard />;
}
