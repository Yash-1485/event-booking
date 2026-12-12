import type { User } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import type { CreateUserRecordInput } from '../types/auth.types.js';

/**
 * Repository contract for User persistence.
 * Decouples business logic (AuthService) from Prisma/PostgreSQL for fast unit testing.
 */
export interface IUserRepository {
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<User | null>;
    create(data: CreateUserRecordInput): Promise<User>;
}

/**
 * Prisma/PostgreSQL implementation of IUserRepository.
 */
export class PrismaUserRepository implements IUserRepository {
    async findByEmail(email: string): Promise<User | null> {
        return prisma.user.findUnique({ where: { email } });
    }

    async findById(id: string): Promise<User | null> {
        return prisma.user.findUnique({ where: { id } });
    }

    async create(data: CreateUserRecordInput): Promise<User> {
        return prisma.user.create({
            data: {
                name: data.name,
                email: data.email,
                passwordHash: data.passwordHash,
                role: data.role ?? 'USER',
            },
        });
    }
}
