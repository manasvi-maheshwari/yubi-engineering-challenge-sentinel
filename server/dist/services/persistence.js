import mongoose from 'mongoose';
import { AuditRecord } from '../models/AuditRecord.js';
export async function connectDatabase(uri) {
    if (!uri)
        return false;
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 4000 });
    return true;
}
export async function persistOutcomes(outcomes) {
    if (mongoose.connection.readyState !== 1 || outcomes.length === 0)
        return { persisted: 0, skipped: outcomes.length };
    let persisted = 0;
    for (const outcome of outcomes) {
        try {
            await AuditRecord.updateOne({ eventId: outcome.eventId }, { $setOnInsert: { ...outcome, timestamp: new Date(outcome.timestamp) } }, { upsert: true });
            persisted++;
        }
        catch (error) {
            if (!(error instanceof Error) || !('code' in error && error.code === 11000))
                throw error;
        }
    }
    return { persisted, skipped: outcomes.length - persisted };
}
export async function readRecentAudit(limit = 100) {
    if (mongoose.connection.readyState !== 1)
        return [];
    return AuditRecord.find().sort({ createdAt: -1 }).limit(Math.min(limit, 500)).lean();
}
