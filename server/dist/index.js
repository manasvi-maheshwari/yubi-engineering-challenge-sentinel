import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './services/persistence.js';
const port = Number(process.env.PORT ?? 4000);
connectDatabase(process.env.MONGODB_URI).then(connected => {
    if (!connected)
        console.warn('[SENTINEL] MongoDB URI absent; running in in-memory demo mode.');
    app.listen(port, () => console.log(`[SENTINEL] API listening on http://localhost:${port}`));
}).catch(error => { console.error('[SENTINEL] Database connection failed:', error); process.exit(1); });
