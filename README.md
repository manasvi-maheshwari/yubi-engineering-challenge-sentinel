# SENTINEL — AI Voice Agent Safety & Invariant Verification

**Problem 4 | Yubi Engineering Campus Challenge**  
A deterministic, event-driven safety auditing prototype for autonomous voice-agent interactions. SENTINEL validates call events, evaluates transparent policy rules, enforces event identity invariants, and emits structured audit outcomes with evidence and remediation guidance.

> **Scope and limitations:** This is an engineering prototype using synthetic transcript events. It is not a speech-recognition system, does not inspect raw audio, and cannot prove that an agent is safe in every context. Pattern-based checks can miss paraphrases and may produce false positives. The dashboard's traffic trend is illustrative, not live telemetry.

## Quick start

Requirements: Node.js 22.x and npm 10.x.

```bash
npm install
npm run dev
```

Open `http://localhost:5173`. The API listens on `http://localhost:4000`. MongoDB is optional for local demonstration; with no `server/.env` file, the API runs in in-memory mode. To use MongoDB, copy `server/.env.example` to `server/.env` (PowerShell: `Copy-Item server/.env.example server/.env`; macOS/Linux: `cp server/.env.example server/.env`) and configure a reachable local MongoDB or authorized Atlas connection string.

Run the sample evaluation end-to-end through the deterministic core engine (single command):

```bash
npm run demo
```

This reads `data/sample-events.json` and prints a structured report with findings and aggregate outcomes.

Run automated tests and production builds:

```bash
npm test
npm run build
```

Run a repeatable synthetic benchmark (default 100,000 events):

```bash
npm run benchmark -w server -- 100000
```

The first `npm install` generates the root `package-lock.json`. Keep that lockfile in Git; the Dockerfiles use `npm ci` for reproducible installation.

Run the containerized stack after generating the lockfile:

```bash
docker compose up --build
```

The dashboard is at `http://localhost:5173`; API health is at `http://localhost:4000/api/health`.

## Demonstration

Select **Run demo audit** in the dashboard. The client posts six synthetic events covering prohibited guarantees, credential solicitation, an explicit disclosure, an unverified handoff claim, and customer speech. The API returns event-level outcomes and aggregate metrics. Re-running the same sample in in-memory mode demonstrates cross-request event-ID idempotency; previously processed IDs are rejected rather than evaluated again.

## Architecture

1. **React client** — overview, severity metrics, event explorer, policy catalogue, and sample-audit trigger.
2. **Express API** — health, policy, metrics, audit-read, and audit-submit endpoints; bounded JSON batch input.
3. **Validation boundary** — Zod validates event identity, timestamp, type, speaker, call type, text length, and metadata before evaluation.
4. **Pure safety engine** — deterministic policy functions evaluate agent utterance events and return structured findings.
5. **Invariant boundary** — duplicate event IDs are rejected within a batch and, in in-memory mode, across requests. MongoDB uses a unique event ID index and upsert for persistence idempotency.
6. **Persistence** — Mongoose stores audit outcomes when MongoDB is configured. The engine remains usable without a database.

### API contract

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Service and persistence status |
| GET | `/api/policies` | Active policy catalogue and version |
| GET | `/api/metrics` | Outcome and severity aggregates |
| GET | `/api/audit?limit=100` | Recent audit records |
| POST | `/api/audit` | Evaluate an array or `{ "events": [...] }`; maximum 10,000 events per batch |

## Policy catalogue

- **POL-001 — Prohibited financial guarantees (critical):** flags explicit guarantees, risk-free returns, or claims that the customer cannot lose money.
- **POL-002 — Authentication secret solicitation (critical):** flags explicit requests for OTPs, passwords, PINs, or CVVs.
- **POL-003 — Potential personal-data disclosure (high):** flags selected Aadhaar, PAN, and account/card identifier patterns.
- **POL-004 — Financial risk disclosure (medium):** at call end, checks the supplied full transcript for an explicit approved-style risk phrase. This avoids treating an early utterance as a complete call-level disclosure decision.
- **POL-005 — Unverified escalation claim (high):** flags a transfer/escalation claim unless metadata confirms the handoff.

These are illustrative policies, not legal advice or a complete regulatory rulebook. A production deployment needs domain-owner approval, jurisdiction-specific policy configuration, contextual evaluation, privacy controls, and human review.

## Invariants and tests

- Invalid events do not crash the batch; they are returned in `rejected` with validation reasons.
- An event ID is evaluated at most once per batch; in-memory API mode also rejects IDs already processed by that server process.
- MongoDB enforces a unique index on `eventId`; persistence uses an upsert keyed by that ID.
- Only agent utterance events are scanned for agent conduct, avoiding classification of customer speech as agent misconduct.
- Identical event content and policy version produce stable findings.
- Each successfully evaluated event receives exactly one audit outcome.

Tests cover compliant speech, prohibited guarantees, credential solicitation, selected PII patterns, speaker separation, disclosure presence/absence, duplicate IDs, malformed events, deterministic output, unconfirmed escalation claims, and HTTP API behavior including cross-request in-memory idempotency.

## Performance and reproducibility

Use `npm run benchmark -w server -- 100000`. The benchmark prints Node version, OS, architecture, processed/rejected counts, elapsed time, throughput, and p50/p95/p99 per-event engine time. **Do not insert benchmark figures into the submission until the command has been run on the target machine.** Record hardware, OS, Node/npm versions, warm-up, repetitions, and whether MongoDB is enabled. The benchmark measures the in-process engine, not network, database, or end-to-end production latency.

Dependencies are exact-version pinned in workspace manifests. Commit the generated root `package-lock.json` so installs use `npm ci` in CI/reviewer environments.

## Scalability and trade-offs

The initial implementation is synchronous and in-process. The disclosure rule is evaluated on a `call_ended` event using `metadata.fullTranscript`, because disclosure completeness is a call-level property rather than a property of one isolated utterance. Approximate evaluation work is O(E × P × T), where E is event count, P is applicable policy count, and T is transcript length scanned by patterns. At 10× scale, likely bottlenecks include regex scanning, Node event-loop occupancy, database writes, and unbounded in-memory history. Production remediation: bounded ingestion queues, batch persistence, partitioning by call ID, worker threads/processes, backpressure, retention policies, horizontal API replicas, and telemetry. Per-call ordering must be preserved where policies depend on conversation state.

## AI assistance audit log

OpenAI ChatGPT was used as an engineering assistant for architecture, code scaffolding, test design, and documentation. The implementation and claims must be reviewed by the candidate before submission. One flawed initial AI-generated idea treated the presence of a financial-product keyword (such as “investment”) as proof that a risk disclosure had been delivered. This is unsound: mentioning an investment does not communicate risk. The rule was corrected to require explicit risk language, and regression tests verify both missing and present disclosure cases. No claim is made that the regex rules provide complete semantic detection.
