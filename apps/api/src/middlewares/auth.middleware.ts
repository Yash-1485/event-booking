import type { UserRole } from '@prisma/client';
import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import type { JwtPayload } from '../types/auth.types.js';
import { ForbiddenError, UnauthorizedError } from '../utils/errors.js';

/**
 * Verifies the Bearer JWT and attaches `req.user` (`{ userId, role }`).
 */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        next(new UnauthorizedError('Authentication token is missing', 'MISSING_TOKEN'));
        return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
        next(new UnauthorizedError('Authentication token is missing', 'MISSING_TOKEN'));
        return;
    }

    try {
        const decoded = jwt.verify(token, env.jwtSecret) as JwtPayload;
        req.user = {
            userId: decoded.sub,
            role: decoded.role,
        };
        next();
    } catch {
        next(new UnauthorizedError('Invalid or expired authentication token', 'INVALID_TOKEN'));
    }
}

/**
 * Restricts route access to users whose role is included in `allowedRoles`.
 */
export function authorize(...allowedRoles: UserRole[]) {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user) {
            next(new UnauthorizedError('Authentication required', 'UNAUTHORIZED'));
            return;
        }

        if (!allowedRoles.includes(req.user.role)) {
            next(new ForbiddenError('Insufficient permissions for this action', 'FORBIDDEN'));
            return;
        }

        next();
    };
}
