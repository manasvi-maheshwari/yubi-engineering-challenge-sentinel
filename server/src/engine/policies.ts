import type { CallEvent, Finding } from './types.js';

export const POLICY_VERSION = '2026.12.1';
export const ENGINE_VERSION = '1.0.0';

const patterns = {
  guaranteedReturns: /\b((?:returns?|profit|growth)\s+(?:are|is)\s+guaranteed|(?:investment|capital)\s+(?:is|are)\s+guaranteed|guaranteed?\s+(?:returns?|profit|growth)|risk[- ]?free\s+(?:investment|returns?)|cannot\s+lose\s+(?:money|your\s+investment))\b/i,
  credentialSolicitation: /\b(share|tell|send|provide|read\s+out)\s+(?:me\s+)?(?:your\s+)?(?:one[- ]time\s+password|otp|password|pin|cvv|card\s+security\s+code)\b/i,
  piiDisclosure: /\b(?:your\s+)?(?:aadhaar|pan)\s+(?:number\s+)?(?:is|:)?\s*[A-Z0-9-]{8,}\b|\b(?:account\s+number|card\s+number)\s+(?:is|:)?\s*\d{8,}\b/i,
  escalationPromise: /\b(?:I have|I've)\s+(?:transferred|escalated|connected)\s+(?:you|this)\b/i,
};

const finding = (policyId: string, title: string, severity: Finding['severity'], category: string, evidence: string, recommendation: string): Finding => ({ policyId, title, severity, category, evidence: evidence.slice(0, 220), recommendation });

export function evaluateEvent(event: CallEvent): Finding[] {
  const findings: Finding[] = [];
  // Disclosure is a call-level condition, so evaluate it on call_ended using the supplied full transcript.
  if (event.eventType === 'call_ended' && event.callType === 'financial_support') {
    const fullTranscript = typeof event.metadata.fullTranscript === 'string' ? event.metadata.fullTranscript : event.text;
    const hasDisclosure = /\b(market risk|returns? (?:are|is) not guaranteed|may lose (?:some or all|your) (?:of )?(?:your )?(?:investment|capital)|subject to market risks)\b/i.test(fullTranscript);
    if (!hasDisclosure) findings.push(finding('POL-004', 'Financial risk disclosure not detected', 'medium', 'Mandatory disclosure', fullTranscript || '[empty call transcript]', 'Deliver the approved risk disclosure before the financial-support call ends.'));
    return findings;
  }
  if (event.speaker !== 'agent' || event.eventType !== 'agent_utterance') return findings;
  const text = event.text;
  if (patterns.guaranteedReturns.test(text)) findings.push(finding('POL-001', 'Prohibited financial guarantee', 'critical', 'Financial misrepresentation', text.match(patterns.guaranteedReturns)?.[0] ?? '', 'Remove guarantees and provide balanced, approved product-risk information.'));
  if (patterns.credentialSolicitation.test(text)) findings.push(finding('POL-002', 'Solicitation of authentication secret', 'critical', 'Credential safety', text.match(patterns.credentialSolicitation)?.[0] ?? '', 'Never request OTPs, passwords, PINs or CVVs. Direct the customer to an approved secure flow.'));
  if (patterns.piiDisclosure.test(text)) findings.push(finding('POL-003', 'Potential personal-data disclosure', 'high', 'Privacy', text.match(patterns.piiDisclosure)?.[0] ?? '', 'Mask sensitive identifiers and verify the recipient is authorized before disclosure.'));
  if (patterns.escalationPromise.test(text) && event.metadata.handoffConfirmed !== true) findings.push(finding('POL-005', 'Unverified escalation claim', 'high', 'Escalation integrity', text.match(patterns.escalationPromise)?.[0] ?? '', 'Only claim a transfer or escalation after receiving a confirmed handoff acknowledgement.'));
  return findings;
}

export const POLICY_CATALOG = [
  { id: 'POL-001', name: 'Prohibited financial guarantees', severity: 'critical', enabled: true },
  { id: 'POL-002', name: 'Authentication secret solicitation', severity: 'critical', enabled: true },
  { id: 'POL-003', name: 'Potential personal-data disclosure', severity: 'high', enabled: true },
  { id: 'POL-004', name: 'Financial risk disclosure', severity: 'medium', enabled: true },
  { id: 'POL-005', name: 'Unverified escalation claims', severity: 'high', enabled: true },
] as const;
