import { env } from '../config/env';
import { FailureLog } from '../models/FailureLog';

export interface ZapierDeliveryOptions {
  url?: string;
  timeoutMs?: number;
}

export interface ZapierDeliveryResult {
  skipped: boolean;
  delivered: boolean;
  status?: number;
  error?: string;
}

const defaultTimeoutMs = 3000;

export async function sendCallEndedToZapier(
  payload: Record<string, unknown>,
  options: ZapierDeliveryOptions = {}
): Promise<ZapierDeliveryResult> {
  const url = options.url ?? env.ZAPIER_CALL_ENDED_WEBHOOK_URL;

  if (!url) {
    return { skipped: true, delivered: false };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? defaultTimeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Zapier webhook returned HTTP ${response.status}`);
    }

    console.log(`Zapier call-ended webhook delivered with HTTP ${response.status}`);
    return { skipped: false, delivered: true, status: response.status };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown Zapier delivery error';

    console.error(`Zapier call-ended webhook delivery failed: ${message}`);
    await FailureLog.create({
      source: 'zapier',
      eventType: 'call-ended-delivery',
      message,
      rawPayload: payload
    });

    return { skipped: false, delivered: false, error: message };
  } finally {
    clearTimeout(timeout);
  }
}

export function sendCallEndedToZapierInBackground(payload: Record<string, unknown>): void {
  if (!env.ZAPIER_CALL_ENDED_WEBHOOK_URL) {
    return;
  }

  void sendCallEndedToZapier(payload).catch((error) => {
    const message = error instanceof Error ? error.message : 'Unknown background Zapier error';
    console.error(`Unexpected Zapier background delivery error: ${message}`);
  });
}
