import { Router } from 'express';
import { auditBatch } from '../engine/audit.js';
import { POLICY_CATALOG, POLICY_VERSION } from '../engine/policies.js';
import { persistOutcomes, readRecentAudit } from '../services/persistence.js';
export const api = Router();
let memoryAudit = [];
const memorySeenEventIds = new Set();
let counters = { received: 0, processed: 0, rejected: 0 };
api.get('/health', (_req, res) => res.json({ status: 'ok', service: 'sentinel-api', policyVersion: POLICY_VERSION, persistence: process.env.MONGODB_URI ? 'configured' : 'memory-mode' }));
api.get('/policies', (_req, res) => res.json({ version: POLICY_VERSION, policies: POLICY_CATALOG }));
api.get('/metrics', async (_req, res) => {
    const stored = await readRecentAudit(500);
    const source = stored.length ? stored : memoryAudit;
    const findings = source.flatMap(x => x.findings);
    res.json({ totals: { ...counters, flagged: source.filter(x => x.status === 'flagged').length, compliant: source.filter(x => x.status === 'compliant').length, reviewRequired: source.filter(x => x.status === 'review_required').length }, severity: { critical: findings.filter(x => x.severity === 'critical').length, high: findings.filter(x => x.severity === 'high').length, medium: findings.filter(x => x.severity === 'medium').length, low: findings.filter(x => x.severity === 'low').length }, policyBreakdown: Object.entries(findings.reduce((a, f) => (a[f.policyId] = (a[f.policyId] ?? 0) + 1, a), {})).map(([policyId, count]) => ({ policyId, count })) });
});
api.get('/audit', async (req, res) => {
    const limit = Number(req.query.limit ?? 100);
    const stored = await readRecentAudit(limit);
    res.json({ records: stored.length ? stored : memoryAudit.slice(-Math.min(limit, 500)).reverse(), mode: stored.length ? 'mongodb' : 'memory' });
});
api.post('/audit', async (req, res) => {
    const events = Array.isArray(req.body) ? req.body : req.body?.events;
    if (!Array.isArray(events)) {
        res.status(400).json({ error: 'Request body must be an array or an object containing an events array.' });
        return;
    }
    if (events.length > 10000) {
        res.status(413).json({ error: 'Batch limit is 10,000 events.' });
        return;
    }
    const result = auditBatch(events);
    // In memory mode, extend idempotency across separate HTTP batches as well.
    if (process.env.MONGODB_URI === undefined) {
        const fresh = result.outcomes.filter(outcome => !memorySeenEventIds.has(outcome.eventId));
        const previouslySeen = result.outcomes.filter(outcome => memorySeenEventIds.has(outcome.eventId));
        previouslySeen.forEach(outcome => result.rejected.push({ index: events.findIndex((event) => event?.eventId === outcome.eventId), eventId: outcome.eventId, reason: 'Duplicate eventId previously processed by this server; event was not evaluated.' }));
        fresh.forEach(outcome => memorySeenEventIds.add(outcome.eventId));
        result.outcomes = fresh;
        result.summary.processed = fresh.length;
        result.summary.rejected = result.rejected.length;
        result.summary.flagged = fresh.filter(o => o.status === 'flagged').length;
        result.summary.compliant = fresh.filter(o => o.status === 'compliant').length;
        result.summary.reviewRequired = fresh.filter(o => o.status === 'review_required').length;
    }
    counters.received += result.summary.received;
    counters.processed += result.summary.processed;
    counters.rejected += result.summary.rejected;
    memoryAudit = [...memoryAudit, ...result.outcomes].slice(-5000);
    const persistence = await persistOutcomes(result.outcomes);
    res.status(200).json({ ...result, persistence });
});
