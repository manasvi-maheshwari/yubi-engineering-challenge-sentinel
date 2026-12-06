# Problem 4 — AI Voice Agent Safety & Invariant Verification

**Candidate Name:** Manasvi Maheshwari  
**Institution & Roll Identifier:** VIT Bhopal University | 23BAI10157 
**GitHub Repository Link:** https://github.com/manasvi-maheshwari/yubi-engineering-challenge-sentinel
**Target Commit Hash:** [Commit SHA]

## 1. Problem Definition
SENTINEL is a deterministic auditing prototype for autonomous voice-agent transcript events. It evaluates explicit safety policies, identifies policy violations, and produces traceable audit outcomes. The prototype addresses prohibited financial guarantees, credential solicitation, potential personal-data disclosure, missing financial risk disclosures, and unverified escalation claims.

## 2. Solution Approach with Use Case
A batch of call events enters an Express API, is validated with Zod, and is passed to a pure TypeScript policy engine. Findings include policy ID, severity, category, evidence excerpt, and remediation guidance. Outcomes are returned to the React monitoring dashboard and persisted to MongoDB when configured. The dashboard provides summary metrics, severity counts, an audit explorer, policy catalogue, and a sample-audit action.

**Trade-off:** Deterministic patterns are fast, explainable, and reproducible, but do not reliably understand every paraphrase or context. Critical controls remain explicit; uncertain semantic cases require human review or a separately validated model-assisted layer.

## 3. User Interface Design
The React dashboard contains an overview, call-safety metrics, severity breakdown, event search/filter, policy catalogue, and recent audit activity. The traffic trend shown is labelled illustrative and is not represented as live production telemetry.

## 4. System Architecture & Technical Approach
The stack is React, TypeScript, Node.js, Express, Zod, Mongoose, MongoDB, Jest, Supertest, and Recharts. The safety engine is independent of the database and UI. A `Set` provides batch event-ID deduplication; in-memory API mode also tracks processed IDs across requests. MongoDB has a unique `eventId` index and uses upsert for persistence idempotency. Compiled regular expressions inspect bounded transcript text. The approximate evaluation complexity is O(E × P × T), where E is events, P is applicable policies, and T is text length scanned.

## 5. Invariants, Concurrency & Edge Conditions
- Invalid events are rejected with validation reasons without aborting the batch.
- Duplicate event IDs are rejected within a batch; in-memory mode also rejects IDs already processed by that server process.
- Only agent utterances are checked for agent conduct; customer speech is not classified as agent misconduct.
- Financial disclosure completeness is evaluated at `call_ended` against the supplied full transcript, rather than judging an isolated utterance.
- Identical event content and policy version produce stable findings.
- Every successfully evaluated event receives one audit outcome.

Tests cover clean events, guarantees, OTP requests, PAN-like identifier disclosure, speaker separation, disclosure presence/absence, duplicate IDs, malformed events, stable findings, and unverified escalation claims. Processing is currently synchronous; no multi-worker concurrency guarantee is claimed.

## 6. Empirical Benchmarks & Performance Metrics
Run `npm run benchmark -w server -- 100000`. Record the actual machine, OS, Node version, input size, warm-up, repetitions, elapsed time, throughput, and p50/p95/p99. The benchmark measures the in-process engine, not database or end-to-end network latency. No unmeasured performance figures are claimed.

## 7. Trade-Off Analysis & Scalability Limits
The prototype prioritizes transparency and reproducibility over semantic coverage. At 10× scale, likely bottlenecks are regex scanning, event-loop occupancy, database writes, and in-memory history. Production remediation includes bounded queues, backpressure, batch writes, worker processes, partitioning by call ID, horizontal replicas, observability, retention controls, and access management. Per-call ordering must be preserved for stateful policies.

## 8. AI Assistance Audit Log
OpenAI ChatGPT assisted with architecture, scaffolding, test design, and documentation. One flawed generated approach treated a financial-product keyword such as “investment” as proof that a risk disclosure had been delivered. This was rejected because mentioning a product does not communicate risk. The rule was changed to require explicit risk language and to evaluate the complete transcript at call end; regression tests cover both disclosure-present and disclosure-missing cases. The candidate must review and understand all submitted code.
