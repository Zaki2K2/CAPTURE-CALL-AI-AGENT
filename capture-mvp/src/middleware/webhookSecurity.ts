import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

type WebhookProvider = 'vapi' | 'calendly';

function headerValue(req: Request, name: string): string {
  const value = req.header(name);
  return value?.trim() ?? '';
}

function bearerToken(req: Request): string {
  const authorization = headerValue(req, 'authorization');
  return authorization.toLowerCase().startsWith('bearer ') ? authorization.slice(7).trim() : '';
}

export function isWebhookAuthorized(provider: WebhookProvider, req: Request): boolean {
  if (!env.WEBHOOK_SECURITY_ENABLED) {
    return true;
  }

  if (provider === 'vapi') {
    const expected = env.VAPI_WEBHOOK_SECRET;
    if (!expected) {
      return false;
    }

    return (
      headerValue(req, 'x-vapi-secret') === expected ||
      headerValue(req, 'x-capture-webhook-secret') === expected ||
      bearerToken(req) === expected
    );
  }

  const expected = env.CALENDLY_WEBHOOK_SIGNING_KEY;
  if (!expected) {
    return false;
  }

  // TODO: Replace this placeholder equality check with Calendly's production
  // HMAC/timestamp verification once the final provider signing docs are applied.
  return (
    headerValue(req, 'x-calendly-signature') === expected ||
    headerValue(req, 'x-capture-webhook-secret') === expected ||
    bearerToken(req) === expected
  );
}

export function requireWebhookSecurity(provider: WebhookProvider) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!isWebhookAuthorized(provider, req)) {
      res.status(401).json({
        success: false,
        message: `${provider} webhook signature missing or invalid`
      });
      return;
    }

    next();
  };
}
