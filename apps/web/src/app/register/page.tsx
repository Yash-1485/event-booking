'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { useAuth } from '@/lib/auth';

export default function RegisterPage() {
    const router = useRouter();
    const { user, isLoading } = useAuth();

    useEffect(() => {
        if (!isLoading && user) {
            router.replace('/');
        }
    }, [isLoading, user, router]);

    return (
        <div className="flex min-h-[70vh] items-center justify-center">
            <RegisterForm />
        </div>
    );
}
