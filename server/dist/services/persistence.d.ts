import mongoose from 'mongoose';
import type { AuditOutcome } from '../engine/types.js';
export declare function connectDatabase(uri?: string): Promise<boolean>;
export declare function persistOutcomes(outcomes: AuditOutcome[]): Promise<{
    persisted: number;
    skipped: number;
}>;
export declare function readRecentAudit(limit?: number): Promise<(mongoose.FlattenMaps<{
    createdAt: NativeDate;
    updatedAt: NativeDate;
    eventId: string;
    callId: string;
    timestamp: NativeDate;
    status: string;
    findings: any[];
    policyVersion: string;
    engineVersion: string;
    processingMs: number;
}> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
})[]>;
