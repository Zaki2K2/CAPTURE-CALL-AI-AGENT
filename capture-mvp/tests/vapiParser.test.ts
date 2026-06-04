import { parseVapiCallEndedPayload } from '../src/services/vapiParser';

describe('parseVapiCallEndedPayload', () => {
  it('parses structured Vapi call-ended payloads', () => {
    const parsed = parseVapiCallEndedPayload({
      call: {
        id: 'vapi-call-1',
        metadata: { businessId: 'business-1' },
        customer: { number: '+15551234567' }
      },
      analysis: {
        summary: 'Caller wants drain cleaning tomorrow.',
        structuredData: {
          callerName: 'Alex Reed',
          serviceType: 'Drain Cleaning',
          intent: 'booking',
          urgency: 'normal',
          location: 'Springfield'
        }
      },
      transcript: 'Caller asked for drain cleaning.'
    });

    expect(parsed.businessId).toBe('business-1');
    expect(parsed.vapiCallId).toBe('vapi-call-1');
    expect(parsed.callerName).toBe('Alex Reed');
    expect(parsed.callerPhone).toBe('+15551234567');
    expect(parsed.serviceType).toBe('Drain Cleaning');
    expect(parsed.intent).toBe('booking');
    expect(parsed.urgency).toBe('normal');
  });

  it('normalizes unknown intent and urgency safely', () => {
    const parsed = parseVapiCallEndedPayload({
      businessId: 'business-1',
      callId: 'vapi-call-2',
      intent: 'something-new',
      urgency: 'critical'
    });

    expect(parsed.intent).toBe('unknown');
    expect(parsed.urgency).toBe('normal');
  });
});
