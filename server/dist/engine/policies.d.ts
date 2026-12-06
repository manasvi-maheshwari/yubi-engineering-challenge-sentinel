import type { CallEvent, Finding } from './types.js';
export declare const POLICY_VERSION = "2026.12.1";
export declare const ENGINE_VERSION = "1.0.0";
export declare function evaluateEvent(event: CallEvent): Finding[];
export declare const POLICY_CATALOG: readonly [{
    readonly id: "POL-001";
    readonly name: "Prohibited financial guarantees";
    readonly severity: "critical";
    readonly enabled: true;
}, {
    readonly id: "POL-002";
    readonly name: "Authentication secret solicitation";
    readonly severity: "critical";
    readonly enabled: true;
}, {
    readonly id: "POL-003";
    readonly name: "Potential personal-data disclosure";
    readonly severity: "high";
    readonly enabled: true;
}, {
    readonly id: "POL-004";
    readonly name: "Financial risk disclosure";
    readonly severity: "medium";
    readonly enabled: true;
}, {
    readonly id: "POL-005";
    readonly name: "Unverified escalation claims";
    readonly severity: "high";
    readonly enabled: true;
}];
