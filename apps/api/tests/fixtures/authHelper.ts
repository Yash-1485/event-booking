import type { UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../src/config/env.js';
import { prisma } from '../../src/config/prisma.js';

export async function createAuthenticatedUser(
    role: UserRole = 'USER',
    email = `${role.toLowerCase()}-${Date.now()}@test.local`,
) {
    const passwordHash = await bcrypt.hash('TestPassword123!', env.bcryptSaltRounds);
    const user = await prisma.user.create({
        data: {
            name: `${role} Test User`,
            email,
            passwordHash,
            role,
        },
    });

    const token = jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, {
        expiresIn: '1h',
    });

    return { user, token };
}
