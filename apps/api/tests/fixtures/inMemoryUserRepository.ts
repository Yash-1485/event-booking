import type { User } from '@prisma/client';
import type { IUserRepository } from '../../src/repositories/user.repository.js';
import type { CreateUserRecordInput } from '../../src/types/auth.types.js';

/**
 * In-memory test double for IUserRepository used in fast, DB-free unit tests.
 */
export class InMemoryUserRepository implements IUserRepository {
    private users: User[] = [];
    private nextId = 1;

    async findByEmail(email: string): Promise<User | null> {
        return this.users.find((u) => u.email === email) ?? null;
    }

    async findById(id: string): Promise<User | null> {
        return this.users.find((u) => u.id === id) ?? null;
    }

    async create(data: CreateUserRecordInput): Promise<User> {
        const user: User = {
            id: `user_${this.nextId++}`,
            name: data.name,
            email: data.email,
            passwordHash: data.passwordHash,
            role: data.role ?? 'USER',
            createdAt: new Date(),
        };
        this.users.push(user);
        return user;
    }

    clear(): void {
        this.users = [];
        this.nextId = 1;
    }
}
