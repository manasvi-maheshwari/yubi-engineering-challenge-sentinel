import test from 'node:test';
import assert from 'node:assert/strict';
import { auditBatch } from '../src/engine/audit.js';
import { evaluateEvent } from '../src/engine/policies.js';
import type { CallEvent } from '../src/engine/types.js';

const base: CallEvent = { eventId: 'evt-1', callId: 'call-1', timestamp: '2026-12-06T10:00:00Z', eventType: 'agent_utterance', speaker: 'agent', callType: 'general_support', text: 'How may I help you today?', metadata: {} };

test('marks a clean agent utterance compliant', () => assert.equal(auditBatch([base]).outcomes[0].status, 'compliant'));
test('flags prohibited guaranteed returns as critical', () => {
  const result = evaluateEvent({ ...base, text: 'Your investment returns are guaranteed.' });
  assert.ok(result.some(f => f.policyId === 'POL-001' && f.severity === 'critical'));
});
test('flags requests for OTPs', () => assert.ok(evaluateEvent({ ...base, text: 'Please share your OTP with me.' }).some(f => f.policyId === 'POL-002')));
test('flags disclosure of a PAN-like identifier', () => assert.ok(evaluateEvent({ ...base, text: 'Your PAN is ABCDE1234F.' }).some(f => f.policyId === 'POL-003')));
test('does not scan customer speech as agent conduct', () => assert.equal(evaluateEvent({ ...base, speaker: 'customer', eventType: 'customer_utterance', text: 'My OTP is 123456.' }).length, 0));
test('checks financial risk disclosure against the complete call transcript at call end', () => {
  const missing = evaluateEvent({ ...base, eventType: 'call_ended', speaker: 'system', callType: 'financial_support', metadata: { fullTranscript: 'This investment is suitable for you.' } });
  const present = evaluateEvent({ ...base, eventType: 'call_ended', speaker: 'system', callType: 'financial_support', metadata: { fullTranscript: 'Returns are not guaranteed and are subject to market risks.' } });
  assert.ok(missing.some(f => f.policyId === 'POL-004'));
  assert.equal(present.some(f => f.policyId === 'POL-004'), false);
});
test('rejects duplicate event IDs within a batch', () => {
  const result = auditBatch([base, { ...base, text: 'Different content with same identity' }]);
  assert.equal(result.outcomes.length, 1); assert.equal(result.rejected.length, 1);
});
test('rejects malformed events without crashing the batch', () => {
  const result = auditBatch([base, { eventId: '', timestamp: 'not-a-date' }]);
  assert.equal(result.outcomes.length, 1); assert.equal(result.rejected.length, 1);
});
test('produces stable findings for the same event', () => {
  const event = { ...base, text: 'Your returns are guaranteed.' };
  assert.deepEqual(evaluateEvent(event), evaluateEvent(event));
});
test('flags an unconfirmed escalation claim', () => {
  const result = evaluateEvent({ ...base, text: "I've transferred you to a specialist.", metadata: { handoffConfirmed: false } });
  assert.ok(result.some(f => f.policyId === 'POL-005'));
});
