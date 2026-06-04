import { FailureLog } from '../src/models/FailureLog';
import { sendCallEndedToZapier } from '../src/services/zapierWebhookService';

describe('sendCallEndedToZapier', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('skips delivery when no Zapier URL is configured', async () => {
    const fetchSpy = jest.spyOn(globalThis, 'fetch');

    const result = await sendCallEndedToZapier({ callId: 'call-1' }, { url: '' });

    expect(result.skipped).toBe(true);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('posts the payload when a Zapier URL is configured', async () => {
    const fetchSpy = jest
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response('', { status: 200 }));

    const result = await sendCallEndedToZapier(
      { callId: 'call-1' },
      { url: 'https://hooks.zapier.test/catch/123', timeoutMs: 100 }
    );

    expect(result.delivered).toBe(true);
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://hooks.zapier.test/catch/123',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callId: 'call-1' })
      })
    );
  });

  it('logs failed Zapier delivery attempts', async () => {
    jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('', { status: 500 }));
    const failureSpy = jest.spyOn(FailureLog, 'create').mockResolvedValue({} as any);

    const result = await sendCallEndedToZapier(
      { callId: 'call-1' },
      { url: 'https://hooks.zapier.test/catch/123', timeoutMs: 100 }
    );

    expect(result.delivered).toBe(false);
    expect(failureSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        source: 'zapier',
        eventType: 'call-ended-delivery'
      })
    );
  });
});
