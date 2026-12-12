import express, { Request, Response } from 'express';
import cors from 'cors';

export function createApp() {
    const app = express();

    app.use(
        cors({
            origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
            credentials: true
        }),
    );
    app.use(express.json());

    app.get('/health', (_req: Request, res:Response) => {
        res.status(200).json({ status: 'ok' });
    });

    return app;
}

const app = createApp();
export default app;
