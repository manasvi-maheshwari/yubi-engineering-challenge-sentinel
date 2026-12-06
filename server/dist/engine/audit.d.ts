import { type AuditOutcome } from './types.js';
export type BatchResult = {
    outcomes: AuditOutcome[];
    rejected: Array<{
        index: number;
        eventId?: string;
        reason: string;
    }>;
    summary: {
        received: number;
        processed: number;
        rejected: number;
        flagged: number;
        compliant: number;
        reviewRequired: number;
    };
};
export declare function auditBatch(input: unknown[]): BatchResult;
