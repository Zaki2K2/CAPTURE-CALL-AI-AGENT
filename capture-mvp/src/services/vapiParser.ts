import { CallIntent, CallUrgency } from '../types/domain';
import { firstString, normalizeText } from '../utils/normalize';

export interface ParsedVapiCall {
  businessId: string;
  vapiCallId: string;
  callerName: string;
  callerPhone: string;
  serviceType: string;
  intent: CallIntent;
  urgency: CallUrgency;
  location: string;
  summary: string;
  transcript: string;
  recordingUrl: string;
}

function readPath(payload: any, path: string): unknown {
  return path.split('.').reduce((value, key) => value?.[key], payload);
}

function normalizeIntent(value: string): CallIntent {
  const normalized = normalizeText(value);
  const allowed: CallIntent[] = ['booking', 'quote', 'faq', 'emergency', 'spam', 'callback', 'unknown'];
  return allowed.includes(normalized as CallIntent) ? (normalized as CallIntent) : 'unknown';
}

function normalizeUrgency(value: string): CallUrgency {
  const normalized = normalizeText(value);
  const allowed: CallUrgency[] = ['low', 'normal', 'high', 'emergency'];
  return allowed.includes(normalized as CallUrgency) ? (normalized as CallUrgency) : 'normal';
}

export function parseVapiCallEndedPayload(payload: any): ParsedVapiCall {
  const analysis = payload?.analysis ?? payload?.call?.analysis ?? {};
  const structured = analysis?.structuredData ?? analysis?.structured_data ?? payload?.structuredData ?? {};
  const customer = payload?.customer ?? payload?.call?.customer ?? {};

  return {
    businessId: firstString(
      payload?.businessId,
      payload?.metadata?.businessId,
      payload?.call?.metadata?.businessId,
      payload?.assistant?.metadata?.businessId,
      readPath(payload, 'message.call.metadata.businessId')
    ),
    vapiCallId: firstString(payload?.callId, payload?.id, payload?.call?.id, readPath(payload, 'message.call.id')),
    callerName: firstString(
      structured?.callerName,
      structured?.name,
      payload?.callerName,
      customer?.name,
      payload?.call?.customer?.name
    ),
    callerPhone: firstString(
      structured?.callerPhone,
      structured?.phone,
      payload?.callerPhone,
      customer?.number,
      customer?.phoneNumber,
      payload?.call?.customer?.number
    ),
    serviceType: firstString(
      structured?.serviceType,
      structured?.service,
      payload?.serviceType,
      analysis?.serviceType
    ),
    intent: normalizeIntent(firstString(structured?.intent, payload?.intent, analysis?.intent)),
    urgency: normalizeUrgency(firstString(structured?.urgency, payload?.urgency, analysis?.urgency)),
    location: firstString(structured?.location, payload?.location, analysis?.location),
    summary: firstString(analysis?.summary, payload?.summary, structured?.summary),
    transcript: firstString(payload?.transcript, payload?.call?.transcript, analysis?.transcript),
    recordingUrl: firstString(
      payload?.recordingUrl,
      payload?.recording?.url,
      payload?.call?.recordingUrl,
      payload?.call?.artifact?.recordingUrl
    )
  };
}
