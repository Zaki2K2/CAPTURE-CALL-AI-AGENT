# Zapier Flows

Zapier is the MVP automation layer. The recommended flow is:

```text
Vapi -> CAPTURE backend -> Zapier Catch Hook -> SMS/email/Google Sheets
```

Vapi should send the call-ended webhook to CAPTURE. CAPTURE parses and saves the call, builds the final Zapier-friendly payload, returns that payload to Vapi, and optionally posts the same payload to Zapier when `ZAPIER_CALL_ENDED_WEBHOOK_URL` is configured.

## Flow 1: Zapier Catch Hook Receives CAPTURE Payload

1. In Zapier, create a Zap with `Webhooks by Zapier`.
2. Choose `Catch Hook`.
3. Copy the generated hook URL.
4. Put it in `.env`:

```text
ZAPIER_CALL_ENDED_WEBHOOK_URL=https://hooks.zapier.com/hooks/catch/YOUR_IDS/
```

5. Restart CAPTURE.
6. Test with `docs/examples/vapi-normal-call.json`.

If this env var is empty, CAPTURE skips Zapier delivery silently and still returns the normal Vapi response.

## Expected Payload Fields

Zapier receives:

- `success`
- `callId`
- `businessId`
- `callerName`
- `callerPhone`
- `serviceType`
- `intent`
- `urgency`
- `emergency`
- `calendlyLink`
- `summary`
- `ownerPhone`
- `ownerEmail`
- `messageToCaller`
- `messageToOwner`
- `emergencyMessageToOwner`

## Flow 2: Notify Owner

1. Trigger: Zapier Catch Hook receives CAPTURE payload.
2. Path/filter: if `emergency` is true, send `emergencyMessageToOwner` immediately.
3. Otherwise send `messageToOwner`.
4. Use `ownerPhone` for SMS and `ownerEmail` for email.

## Flow 3: Send Caller Booking Link

1. Trigger: same Catch Hook payload.
2. Filter: `emergency` is false and `calendlyLink` exists.
3. Send SMS/email to `callerPhone`.
4. Message: `messageToCaller`.

For emergency calls, do not send the normal booking link in this MVP. Owner escalation is the action.

## Flow 4: Google Sheets Row

Optional MVP action:

1. Add a Google Sheets `Create Spreadsheet Row` action.
2. Map caller, service, intent, urgency, emergency, summary, Calendly link, owner, and `callId`.
3. Keep MongoDB as the system of record; Sheets is only for demo/customer visibility.

## Failure Behavior

Zapier delivery is non-blocking. If Zapier is down or slow, CAPTURE still returns the Vapi response. Failed delivery attempts are written to `FailureLog` with source `zapier`; configured hook URLs and secrets are not logged.

## Future

Replace Zapier notification delivery with direct Twilio, SendGrid, and retry queues when the product needs stricter reliability and observability.
