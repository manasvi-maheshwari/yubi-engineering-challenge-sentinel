# SENTINEL — Candidate Technical Defense Notes

This is a concise guide for understanding the implementation. The candidate should read the code and run the project personally before the interview.

## 90-second explanation

“SENTINEL is a deterministic safety-auditing prototype for autonomous voice-agent transcript events. Events enter through an Express API and are validated with Zod. A pure TypeScript engine applies five explicit policies and returns findings with policy IDs, severity, evidence and remediation. We distinguish agent speech from customer speech, and we check mandatory financial disclosure at call end against the complete transcript rather than judging one isolated sentence. Duplicate event IDs are rejected within a batch and across requests in in-memory mode. MongoDB stores audit outcomes when configured; the engine itself does not depend on the database. A React dashboard exposes audit results and aggregate metrics. We chose transparent deterministic checks because they are reproducible and easy to audit, while documenting that patterns do not provide complete semantic understanding.”

## Important files

- `server/src/engine/types.ts`: event schema, output types, severity types.
- `server/src/engine/policies.ts`: five policies and evidence/remediation generation.
- `server/src/engine/audit.ts`: batch orchestration, validation, deduplication, status calculation.
- `server/src/routes/api.ts`: REST endpoints and in-memory request state.
- `server/src/models/AuditRecord.ts`: MongoDB schema and unique event ID index.
- `server/src/services/persistence.ts`: optional MongoDB connection and persistence.
- `server/tests/`: unit and HTTP API tests using Node’s built-in test runner and Supertest.
- `client/src/App.tsx`: React dashboard, demo event submission and data display.

## Core concepts to explain

**Why TypeScript?** Static types reduce accidental contract mismatches between API events, policy findings and UI data. Zod is still used because TypeScript types disappear at runtime; untrusted HTTP input must be validated at runtime.

**Why a pure engine?** The policy engine has no Express or MongoDB dependency. It can be unit-tested deterministically, reused by another transport, and benchmarked without database/network noise.

**Why use a Set for duplicate IDs?** Set membership is expected O(1) average time. It prevents a repeated event ID from being evaluated twice in the same batch. In memory mode, a process-level Set extends that protection across requests. A production distributed deployment needs a durable idempotency store or unique-key transaction at the ingestion boundary.

**Why evaluate disclosure at call end?** A single utterance cannot establish whether the full conversation contained a required disclosure. The `call_ended` event carries `metadata.fullTranscript`, so the rule checks the complete supplied transcript. Production would need trusted transcript assembly and evidence of timing/placement, not just phrase presence.

**Why keep MongoDB optional?** The engine's correctness should not depend on database availability. In-memory mode supports a quick local demonstration. Persistent mode stores outcomes; a production system must define retention, access controls, durable queues, and retry semantics.

**What do statuses mean?** `compliant` means no implemented rule fired; it does not prove universal safety. `review_required` means a medium-severity finding exists. `flagged` means at least one high/critical finding exists. Invalid/duplicate input is returned in `rejected`, not as a compliance outcome.

## Known limitations — disclose these honestly

- Transcript text is synthetic/demo input; raw audio and speech-to-text are out of scope.
- Regex/pattern checks miss paraphrases, negation, speaker attribution errors and context; false positives are possible.
- The PII detector covers only selected identifier patterns and is not comprehensive.
- The disclosure rule checks for approved-style phrases but not whether the disclosure was timely, audible, understood or legally sufficient.
- The API has no authentication, authorization, production rate limiting, or tamper-evident audit signatures.
- The initial engine is synchronous and in-process; it is not a 100,000-call production deployment.
- The benchmark measures engine processing only, not end-to-end system latency.

## Likely engineering questions

**Q: How would you scale to 100,000 calls/day?**
A: First measure the event rate and burst profile. Put a bounded queue between ingestion and workers, partition by call ID to preserve ordering, use idempotent consumers, batch database writes, apply backpressure, and horizontally scale stateless API/worker replicas. Monitor queue lag, p95/p99 latency, rejection rate and policy-level false positives. 100,000/day averages about 1.16 calls/second, but bursts and transcript size matter more than the daily average.

**Q: What if the rules change?**
A: Version the policy set and include `policyVersion` and `engineVersion` in every outcome. Keep old policy versions available for replay and regression testing.

**Q: Why not use an LLM for every decision?**
A: A model can improve semantic recall but introduces latency, cost, nondeterminism and prompt/model-version risk. A hybrid design can use deterministic hard constraints for critical rules and model-assisted triage for ambiguous cases, with confidence thresholds and human review.

**Q: What is the most important limitation?**
A: Pattern matches are not proof of contextual meaning. The prototype demonstrates a testable safety-audit architecture, not complete voice-agent safety certification.
