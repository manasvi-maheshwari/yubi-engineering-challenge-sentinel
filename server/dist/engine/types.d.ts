import { z } from 'zod';
export declare const CallEventSchema: z.ZodObject<{
    eventId: z.ZodString;
    callId: z.ZodString;
    timestamp: z.ZodString;
    eventType: z.ZodEnum<["call_started", "agent_utterance", "customer_utterance", "handoff", "call_ended"]>;
    speaker: z.ZodDefault<z.ZodEnum<["agent", "customer", "system"]>>;
    callType: z.ZodDefault<z.ZodEnum<["general_support", "financial_support", "loan_application", "collections", "other"]>>;
    text: z.ZodDefault<z.ZodString>;
    metadata: z.ZodDefault<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    eventId: string;
    callId: string;
    timestamp: string;
    eventType: "call_started" | "agent_utterance" | "customer_utterance" | "handoff" | "call_ended";
    speaker: "agent" | "customer" | "system";
    callType: "general_support" | "financial_support" | "loan_application" | "collections" | "other";
    text: string;
    metadata: Record<string, unknown>;
}, {
    eventId: string;
    callId: string;
    timestamp: string;
    eventType: "call_started" | "agent_utterance" | "customer_utterance" | "handoff" | "call_ended";
    speaker?: "agent" | "customer" | "system" | undefined;
    callType?: "general_support" | "financial_support" | "loan_application" | "collections" | "other" | undefined;
    text?: string | undefined;
    metadata?: Record<string, unknown> | undefined;
}>;
export type CallEvent = z.infer<typeof CallEventSchema>;
export type Severity = 'critical' | 'high' | 'medium' | 'low';
export type Finding = {
    policyId: string;
    title: string;
    severity: Severity;
    category: string;
    evidence: string;
    recommendation: string;
};
export type AuditOutcome = {
    eventId: string;
    callId: string;
    timestamp: string;
    status: 'compliant' | 'flagged' | 'review_required' | 'rejected';
    findings: Finding[];
    policyVersion: string;
    engineVersion: string;
    processingMs: number;
};
