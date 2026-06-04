import {
  calendlyEventStatus,
  parseCalendlyWebhook
} from '../src/services/calendlyWebhookService';

describe('Calendly webhook parsing', () => {
  it('maps invitee.created to booked status', () => {
    expect(calendlyEventStatus('invitee.created')).toBe('booked');
  });

  it('maps invitee.canceled to canceled status', () => {
    expect(calendlyEventStatus('invitee.canceled')).toBe('canceled');
  });

  it('extracts booking details and tracking IDs', () => {
    const parsed = parseCalendlyWebhook({
      event: 'invitee.created',
      payload: {
        uri: 'https://api.calendly.com/invitees/invitee-1',
        name: 'Alex Reed',
        email: 'alex@example.com',
        tracking: {
          utm_content: 'call-1',
          utm_source: 'business-1'
        },
        scheduled_event: {
          uri: 'https://api.calendly.com/events/event-1',
          name: 'Drain Cleaning',
          start_time: '2026-06-05T15:00:00.000Z'
        }
      }
    });

    expect(parsed.status).toBe('booked');
    expect(parsed.callId).toBe('call-1');
    expect(parsed.businessId).toBe('business-1');
    expect(parsed.eventName).toBe('Drain Cleaning');
    expect(parsed.bookingTime?.toISOString()).toBe('2026-06-05T15:00:00.000Z');
  });
});
