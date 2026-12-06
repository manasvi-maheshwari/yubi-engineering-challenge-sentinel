import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';

test('HTTP API exposes a health endpoint', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.status, 'ok');
});
test('HTTP API rejects an invalid audit payload', async () => {
  const response = await request(app).post('/api/audit').send({ notEvents: [] });
  assert.equal(response.status, 400);
});
test('HTTP API accepts and evaluates a valid event batch', async () => {
  const response = await request(app).post('/api/audit').send({ events: [{
    eventId: `api-test-${Date.now()}`, callId: 'api-call-1', timestamp: '2026-12-06T10:00:00Z',
    eventType: 'agent_utterance', speaker: 'agent', callType: 'general_support', text: 'How can I help?', metadata: {},
  }] });
  assert.equal(response.status, 200);
  assert.equal(response.body.summary.processed, 1);
  assert.equal(response.body.outcomes[0].status, 'compliant');
});
test('HTTP API rejects an event ID already processed in a previous in-memory request', async () => {
  const event = { eventId: `idempotency-${Date.now()}`, callId: 'idempotency-call', timestamp: '2026-12-06T10:00:00Z', eventType: 'agent_utterance', speaker: 'agent', callType: 'general_support', text: 'Hello there.', metadata: {} };
  const first = await request(app).post('/api/audit').send({ events: [event] });
  const second = await request(app).post('/api/audit').send({ events: [event] });
  assert.equal(first.body.summary.processed, 1);
  assert.equal(second.body.summary.processed, 0);
  assert.equal(second.body.summary.rejected, 1);
});
test('HTTP API rejects an oversized batch', async () => {
  const response = await request(app).post('/api/audit').send({ events: Array.from({ length: 10001 }, () => ({})) });
  assert.equal(response.status, 413);
});
