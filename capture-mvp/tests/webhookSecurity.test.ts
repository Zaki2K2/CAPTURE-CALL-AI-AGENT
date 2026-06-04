import { env } from '../src/config/env';
import { isWebhookAuthorized } from '../src/middleware/webhookSecurity';

function mockRequest(headers: Record<string, string>) {
  return {
    header(name: string) {
      return headers[name.toLowerCase()];
    }
  } as any;
}

describe('webhook security placeholders', () => {
  const originalSecurityEnabled = env.WEBHOOK_SECURITY_ENABLED;
  const originalVapiSecret = env.VAPI_WEBHOOK_SECRET;
  const originalCalendlyKey = env.CALENDLY_WEBHOOK_SIGNING_KEY;

  afterEach(() => {
    env.WEBHOOK_SECURITY_ENABLED = originalSecurityEnabled;
    env.VAPI_WEBHOOK_SECRET = originalVapiSecret;
    env.CALENDLY_WEBHOOK_SIGNING_KEY = originalCalendlyKey;
  });

  it('allows local/dev webhook requests when security is disabled', () => {
    env.WEBHOOK_SECURITY_ENABLED = false;

    expect(isWebhookAuthorized('vapi', mockRequest({}))).toBe(true);
  });

  it('requires a Vapi secret when security is enabled', () => {
    env.WEBHOOK_SECURITY_ENABLED = true;
    env.VAPI_WEBHOOK_SECRET = 'secret';

    expect(isWebhookAuthorized('vapi', mockRequest({ 'x-vapi-secret': 'secret' }))).toBe(true);
    expect(isWebhookAuthorized('vapi', mockRequest({}))).toBe(false);
  });

  it('requires a Calendly signature placeholder when security is enabled', () => {
    env.WEBHOOK_SECURITY_ENABLED = true;
    env.CALENDLY_WEBHOOK_SIGNING_KEY = 'calendar-secret';

    expect(
      isWebhookAuthorized('calendly', mockRequest({ 'x-calendly-signature': 'calendar-secret' }))
    ).toBe(true);
    expect(isWebhookAuthorized('calendly', mockRequest({}))).toBe(false);
  });
});
