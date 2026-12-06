import express from 'express';
import cors from 'cors';
import { api } from './routes/api.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN?.split(',') ?? true }));
app.use(express.json({ limit: '2mb' }));
app.use('/api', api);
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = err instanceof Error ? err.message : 'Unknown server error';
  res.status(500).json({ error: 'Internal processing failure', detail: process.env.NODE_ENV === 'development' ? message : undefined });
});
export default app;
