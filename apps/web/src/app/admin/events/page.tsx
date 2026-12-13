'use client';

import Link from 'next/link';
import { AdminEventsManager } from '@/components/admin/AdminEventsManager';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';

export default function AdminEventsPage() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        return <p className="text-sm text-muted-foreground">Loading...</p>;
    }

    if (!user || user.role !== 'ADMIN') {
        return (
            <Card className="mx-auto mt-10 max-w-lg">
                <CardHeader>
                    <CardTitle>Admin Access Required</CardTitle>
                    <CardDescription>
                        You must be signed in as an administrator to manage events.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Link href="/" className={buttonVariants({ size: 'sm' })}>
                        Back to Events
                    </Link>
                </CardContent>
            </Card>
        );
    }

    return <AdminEventsManager />;
}
