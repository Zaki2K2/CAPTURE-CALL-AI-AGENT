# CAPTURE MVP

CAPTURE is an AI receptionist and Calendly booking backend for local service businesses. This MVP uses Vapi for voice calls, Zapier for notifications and automation, Calendly for booking links, and MongoDB for simple lead/call storage.

This project intentionally does not use OpenAI directly. Vapi is the AI voice layer.

## Tech Choices

- Node.js + TypeScript + Express: small, direct, and enough for an MVP API.
- MongoDB + Mongoose: webhook payloads and call records are document-shaped and will evolve during early customer testing, so MongoDB avoids premature relational migrations.
- No Redis/BullMQ yet: Zapier handles MVP notifications. Add queues later for direct notification retries.

## Setup

```bash
cd capture-mvp
npm install
cp .env.example .env
npm run dev
```

The API starts on `http://localhost:3001` by default.

Health check:

```bash
curl http://localhost:3001/health
```

Demo console:

```text
http://localhost:3001
```

The console is a static HTML/CSS/JS page served by Express. It can refresh dashboard counts, view businesses/calls, and send normal or emergency webhook test payloads to the local API.

## Environment

```text
NODE_ENV=development
PORT=3001
MONGODB_URI=mongodb://127.0.0.1:27017/capture_mvp
CORS_ORIGIN=*
LOG_LEVEL=info
ZAPIER_CALL_ENDED_WEBHOOK_URL=
VAPI_WEBHOOK_SECRET=
CALENDLY_WEBHOOK_SIGNING_KEY=
WEBHOOK_SECURITY_ENABLED=false
```

## Seed Demo Data

Start MongoDB locally, then run:

```bash
npm run seed
```

This creates or updates the demo business `RapidFix Plumbing` with fake Calendly links.

## API

### Businesses

- `POST /api/businesses`
- `GET /api/businesses`
- `GET /api/businesses/:id`
- `PATCH /api/businesses/:id`
- `DELETE /api/businesses/:id` soft-deactivates the business
- `GET /api/businesses/:businessId/calls`

### Calls

- `GET /api/calls`
- `GET /api/calls/:id`

### Vapi Webhook

Configure Vapi call-ended events to post to:

```text
POST /api/webhooks/vapi/call-ended
```

Include `businessId` in Vapi assistant or call metadata. CAPTURE parses caller details, detects service and emergency status, selects the right Calendly link, stores the call, and returns Zapier-friendly JSON:

```json
{
  "success": true,
  "callId": "...",
  "businessId": "...",
  "callerName": "...",
  "callerPhone": "...",
  "serviceType": "...",
  "intent": "booking",
  "urgency": "normal",
  "emergency": false,
  "calendlyLink": "...",
  "summary": "...",
  "ownerPhone": "...",
  "ownerEmail": "...",
  "messageToCaller": "...",
  "messageToOwner": "...",
  "emergencyMessageToOwner": "..."
}
```

Zapier should use `messageToCaller` for SMS, `messageToOwner` for owner notification, and the `emergency` boolean for urgent paths.

If `ZAPIER_CALL_ENDED_WEBHOOK_URL` is configured, CAPTURE also posts this same response payload to Zapier in the background. The Vapi response is not blocked by Zapier delivery.

Local curl test:

```bash
curl -X POST http://127.0.0.1:3001/api/webhooks/vapi/call-ended \
  -H "Content-Type: application/json" \
  --data @docs/examples/vapi-normal-call.json
```

Emergency test:

```bash
curl -X POST http://127.0.0.1:3001/api/webhooks/vapi/call-ended \
  -H "Content-Type: application/json" \
  --data @docs/examples/vapi-emergency-call.json
```

### Calendly Webhook

Configure Calendly webhooks for:

- `invitee.created`
- `invitee.canceled`

Webhook URL:

```text
POST /api/webhooks/calendly
```

Local curl tests:

```bash
curl -X POST http://127.0.0.1:3001/api/webhooks/calendly \
  -H "Content-Type: application/json" \
  --data @docs/examples/calendly-invitee-created.json
```

```bash
curl -X POST http://127.0.0.1:3001/api/webhooks/calendly \
  -H "Content-Type: application/json" \
  --data @docs/examples/calendly-invitee-canceled.json
```

To match bookings back to calls, send Calendly links with tracking params:

```text
?utm_content=CALL_ID&utm_source=BUSINESS_ID
```

### Dashboard Summary

```text
GET /api/dashboard/summary
```

Returns total calls, leads captured, booking links sent, completed bookings, emergency calls, and canceled bookings.

## Tests

```bash
npm test
```

Tests cover Calendly link selection, emergency detection, Vapi webhook parsing, and Calendly booking status parsing.

## Public Webhook URLs

Local server:

```text
http://127.0.0.1:3001
```

Vapi, Zapier, and Calendly cannot call `127.0.0.1` directly. For local integration testing:

```bash
ngrok http 3001
```

Then configure:

```text
https://YOUR_NGROK_URL/api/webhooks/vapi/call-ended
https://YOUR_NGROK_URL/api/webhooks/calendly
```

## Webhook Security

Local/dev requests are allowed without signatures while `WEBHOOK_SECURITY_ENABLED=false`.

When enabled:

- Vapi webhook accepts `x-vapi-secret`, `x-capture-webhook-secret`, or `Authorization: Bearer <secret>` matching `VAPI_WEBHOOK_SECRET`.
- Calendly webhook accepts `x-calendly-signature`, `x-capture-webhook-secret`, or `Authorization: Bearer <secret>` matching `CALENDLY_WEBHOOK_SIGNING_KEY`.

This is a placeholder structure for MVP security. Production should replace the Calendly placeholder equality check with provider-specific HMAC/timestamp verification.

## MVP Scope

Included:

- Business setup and soft deactivation
- Vapi call-ended webhook
- Calendly webhook handling
- Lead/call/booking/failure storage
- Zapier-friendly response payloads
- Demo business seed data
- Basic operational docs

Not included yet:

- Full CRM
- Billing
- Mobile app
- Complex analytics
- Multi-tenant authentication
- Direct SMS/email delivery

## Future Upgrades

- Redis + BullMQ notification retries
- Twilio direct SMS
- SendGrid direct email
- Stripe billing
- Admin dashboard
- Multi-tenant auth
- CRM integrations
- Direct Calendly Scheduling API booking
