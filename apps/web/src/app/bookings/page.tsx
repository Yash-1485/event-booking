'use client';

import Link from 'next/link';
import { BookingsList } from '@/components/bookings/BookingsList';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';

export default function BookingsPage() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return <p className="text-sm text-muted-foreground">Loading...</p>;
    }

    if (!user) {
        return (
            <Card className="mx-auto mt-10 max-w-lg">
                <CardHeader>
                    <CardTitle>Sign in required</CardTitle>
                    <CardDescription>
                        Please sign in to view and manage your ticket bookings.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Link href="/login" className={buttonVariants({ size: 'sm' })}>
                        Sign In
                    </Link>
                </CardContent>
            </Card>
        );
    }

    return <BookingsList />;
}
