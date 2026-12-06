import { z } from 'zod';
export const CallEventSchema = z.object({
    eventId: z.string().min(1).max(128),
    callId: z.string().min(1).max(128),
    timestamp: z.string().datetime({ offset: true }),
    eventType: z.enum(['call_started', 'agent_utterance', 'customer_utterance', 'handoff', 'call_ended']),
    speaker: z.enum(['agent', 'customer', 'system']).default('system'),
    callType: z.enum(['general_support', 'financial_support', 'loan_application', 'collections', 'other']).default('other'),
    text: z.string().max(12000).default(''),
    metadata: z.record(z.unknown()).default({}),
});
