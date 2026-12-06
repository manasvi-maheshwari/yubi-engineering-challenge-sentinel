import { auditBatch } from './engine/audit.js';
const size = Number(process.argv[2] ?? 100000);
const events = Array.from({ length: size }, (_, i) => ({ eventId: `evt-${i}`, callId: `call-${Math.floor(i / 5)}`, timestamp: '2026-12-06T10:00:00Z', eventType: 'agent_utterance', speaker: 'agent', callType: i % 4 === 0 ? 'financial_support' : 'general_support', text: i % 10 === 0 ? 'Your investment returns are guaranteed.' : 'Returns are subject to market risks. How else may I help?', metadata: {} }));
for (let i = 0; i < 2; i++) auditBatch(events.slice(0, Math.min(5000, size)));
const start = performance.now(); const result = auditBatch(events); const elapsedMs = performance.now() - start;
const latencies = result.outcomes.map(o => o.processingMs).sort((a, b) => a - b);
const percentile = (p: number) => latencies[Math.min(latencies.length - 1, Math.floor(latencies.length * p))] ?? 0;
console.log(JSON.stringify({ environment: { node: process.version, platform: process.platform, arch: process.arch }, inputEvents: size, processed: result.summary.processed, rejected: result.summary.rejected, elapsedMs: Number(elapsedMs.toFixed(2)), throughputEventsPerSecond: Math.round(result.summary.processed / (elapsedMs / 1000)), perEventLatencyMs: { p50: Number(percentile(.5).toFixed(4)), p95: Number(percentile(.95).toFixed(4)), p99: Number(percentile(.99).toFixed(4)) }, flagged: result.summary.flagged, compliant: result.summary.compliant }, null, 2));
