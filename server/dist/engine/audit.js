import { CallEventSchema } from './types.js';
import { ENGINE_VERSION, POLICY_VERSION, evaluateEvent } from './policies.js';
export function auditBatch(input) {
    const seen = new Set();
    const outcomes = [];
    const rejected = [];
    input.forEach((raw, index) => {
        const parsed = CallEventSchema.safeParse(raw);
        if (!parsed.success) {
            rejected.push({ index, reason: parsed.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ') });
            return;
        }
        const event = parsed.data;
        if (seen.has(event.eventId)) {
            rejected.push({ index, eventId: event.eventId, reason: 'Duplicate eventId within this batch; event was not evaluated.' });
            return;
        }
        seen.add(event.eventId);
        const started = performance.now();
        const findings = evaluateEvent(event);
        const processingMs = Number((performance.now() - started).toFixed(4));
        outcomes.push({ eventId: event.eventId, callId: event.callId, timestamp: event.timestamp, status: findings.some(f => f.severity === 'critical' || f.severity === 'high') ? 'flagged' : findings.length ? 'review_required' : 'compliant', findings, policyVersion: POLICY_VERSION, engineVersion: ENGINE_VERSION, processingMs });
    });
    return { outcomes, rejected, summary: { received: input.length, processed: outcomes.length, rejected: rejected.length, flagged: outcomes.filter(o => o.status === 'flagged').length, compliant: outcomes.filter(o => o.status === 'compliant').length, reviewRequired: outcomes.filter(o => o.status === 'review_required').length } };
}
