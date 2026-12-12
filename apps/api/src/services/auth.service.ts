import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { User } from '@prisma/client';
import { env } from '../config/env.js';
import type { IUserRepository } from '../repositories/user.repository.js';
import type {
    AuthResponse,
    JwtPayload,
    LoginInput,
    RegisterInput,
    SafeUser,
} from '../types/auth.types.js';
import { ConflictError, NotFoundError, UnauthorizedError } from '../utils/errors.js';

export class AuthService {
    constructor(private readonly userRepository: IUserRepository) {}

    async register(input: RegisterInput): Promise<AuthResponse> {
        const normalizedEmail = input.email.trim().toLowerCase();
        const trimmedName = input.name.trim();

        const existingUser = await this.userRepository.findByEmail(normalizedEmail);
        if (existingUser) {
            throw new ConflictError('An account with this email already exists', 'EMAIL_TAKEN');
        }

        const passwordHash = await bcrypt.hash(input.password, env.bcryptSaltRounds);
        const createdUser = await this.userRepository.create({
            name: trimmedName,
            email: normalizedEmail,
            passwordHash,
            role: 'USER',
        });

        const token = this.signToken(createdUser);
        return {
            user: this.toSafeUser(createdUser),
            token,
        };
    }

    async login(input: LoginInput): Promise<AuthResponse> {
        const normalizedEmail = input.email.trim().toLowerCase();
        const user = await this.userRepository.findByEmail(normalizedEmail);

        if (!user) {
            throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
        }

        const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
        if (!isPasswordValid) {
            throw new UnauthorizedError('Invalid email or password', 'INVALID_CREDENTIALS');
        }

        const token = this.signToken(user);
        return {
            user: this.toSafeUser(user),
            token,
        };
    }

    async getCurrentUser(userId: string): Promise<SafeUser> {
        const user = await this.userRepository.findById(userId);
        if (!user) {
            throw new NotFoundError('User not found', 'USER_NOT_FOUND');
        }
        return this.toSafeUser(user);
    }

    private signToken(user: User): string {
        const payload: JwtPayload = {
            sub: user.id,
            role: user.role,
        };

        return jwt.sign(payload, env.jwtSecret, {
            expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
        });
    }

    private toSafeUser(user: User): SafeUser {
        const { passwordHash: _passwordHash, ...safeUser } = user;
        return safeUser;
    }
}
