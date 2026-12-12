import type { NextFunction, Request, Response } from 'express';
import { AuthService } from '../services/auth.service.js';
import { UnauthorizedError } from '../utils/errors.js';
import { sendSuccessResponse } from '../utils/response.js';

export class AuthController {
    constructor(private readonly authService: AuthService) {}

    register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const result = await this.authService.register(req.body);
            sendSuccessResponse(res, 201, result, 'User registered successfully');
        } catch (err) {
            next(err);
        }
    };

    login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            const result = await this.authService.login(req.body);
            sendSuccessResponse(res, 200, result, 'Login successful');
        } catch (err) {
            next(err);
        }
    };

    me = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
        try {
            if (!req.user) {
                throw new UnauthorizedError('Authentication required', 'UNAUTHORIZED');
            }
            const user = await this.authService.getCurrentUser(req.user.userId);
            sendSuccessResponse(res, 200, { user });
        } catch (err) {
            next(err);
        }
    };
}
