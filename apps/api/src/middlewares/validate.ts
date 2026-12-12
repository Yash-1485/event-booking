import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { ValidationError } from '../utils/errors.js';

type ValidationTarget = 'body' | 'query' | 'params';

/**
 * Reusable Zod validation middleware for request body, query, or route params.
 */
export function validate(schema: ZodTypeAny, target: ValidationTarget = 'body') {
    return (req: Request, _res: Response, next: NextFunction): void => {
        const result = schema.safeParse(req[target]);
        if (!result.success) {
            const details = result.error.errors.map((issue) => ({
                path: issue.path.join('.'),
                message: issue.message,
            }));
            throw new ValidationError(details);
        }

        req[target] = result.data;
        next();
    };
}
