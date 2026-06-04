import { BusinessDocument } from '../models/Business';
import { CallIntent, CallUrgency, ServiceConfig } from '../types/domain';
import { normalizeText } from '../utils/normalize';

export interface EmergencyInput {
  intent: CallIntent;
  urgency: CallUrgency;
  summary?: string;
  transcript?: string;
  service?: ServiceConfig;
}

export interface EmergencyResult {
  emergency: boolean;
  urgency: CallUrgency;
  matchedKeywords: string[];
  reasons: string[];
}

const riskyTerms = ['urgent', 'asap', 'right away', 'immediately', 'danger', 'unsafe'];

export function detectEmergency(
  business: Pick<BusinessDocument, 'emergencyKeywords'>,
  input: EmergencyInput
): EmergencyResult {
  const text = normalizeText(`${input.summary ?? ''} ${input.transcript ?? ''}`);
  const matchedKeywords = (business.emergencyKeywords ?? []).filter((keyword) =>
    text.includes(normalizeText(keyword))
  );
  const reasons: string[] = [];

  if (input.urgency === 'emergency') {
    reasons.push('urgency_emergency');
  }

  if (input.intent === 'emergency') {
    reasons.push('intent_emergency');
  }

  if (matchedKeywords.length > 0) {
    reasons.push('emergency_keyword');
  }

  const explicitlyEmergency = reasons.length > 0;
  const riskyLanguage = riskyTerms.some((term) => text.includes(term));
  const serviceCanBeEmergency = Boolean(input.service?.isEmergencyEligible);

  if (!explicitlyEmergency && serviceCanBeEmergency && riskyLanguage) {
    return {
      emergency: false,
      urgency: input.urgency === 'low' || input.urgency === 'normal' ? 'high' : input.urgency,
      matchedKeywords,
      reasons: ['risky_language_for_emergency_eligible_service']
    };
  }

  return {
    emergency: explicitlyEmergency,
    urgency: explicitlyEmergency ? 'emergency' : input.urgency,
    matchedKeywords,
    reasons
  };
}
