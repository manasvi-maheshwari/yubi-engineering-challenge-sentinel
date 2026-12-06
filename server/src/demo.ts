import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { auditBatch } from './engine/audit.js';

const samplePath = resolve(process.cwd(), '../data/sample-events.json');
const events = JSON.parse(readFileSync(samplePath, 'utf8')) as unknown[];
const result = auditBatch(events);
console.log(JSON.stringify({
  application: 'SENTINEL',
  mode: 'sample-evaluation',
  input: samplePath,
  summary: result.summary,
  rejected: result.rejected,
  outcomes: result.outcomes.map(outcome => ({ eventId: outcome.eventId, callId: outcome.callId, status: outcome.status, findings: outcome.findings.map(finding => ({ policyId: finding.policyId, severity: finding.severity, title: finding.title })) })),
}, null, 2));
