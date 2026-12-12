import express, { Request, Response } from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import { errorHandler } from './middlewares/errorHandler.js';
import authRouter from './routes/auth.routes.js';

export function createApp() {
    const app = express();

    app.use(
        cors({
            origin: env.corsOrigin,
            credentials: true,
        }),
    );
    app.use(express.json());

    app.get('/health', (_req: Request, res: Response) => {
        res.status(200).json({ status: 'ok' });
    });

    app.use('/api/auth', authRouter);

    app.use(errorHandler);

    return app;
}

const app = createApp();
export default app;
