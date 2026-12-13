'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { LoginForm } from '@/components/auth/LoginForm';
import { useAuth } from '@/lib/auth';

export default function LoginPage() {
    const router = useRouter();
    const { user, isLoading } = useAuth();

    useEffect(() => {
        if (!isLoading && user) {
            router.replace('/');
        }
    }, [isLoading, user, router]);

    return (
        <div className="flex min-h-[70vh] items-center justify-center">
            <LoginForm />
        </div>
    );
}
