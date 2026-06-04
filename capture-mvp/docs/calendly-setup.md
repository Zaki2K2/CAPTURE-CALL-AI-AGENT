# Calendly Setup

## Event Types

Create one Calendly event type per service where useful:

- Leak Repair
- Drain Cleaning
- Water Heater Repair
- General Callback

Store each event link in the business `services[].calendlyLink` field. Store a fallback link in `defaultCalendlyLink`.

## Webhook

Configure a Calendly webhook for:

- `invitee.created`
- `invitee.canceled`

Webhook URL:

```text
POST https://YOUR_DOMAIN/api/webhooks/calendly
```

For local testing:

```bash
ngrok http 3001
```

Then use:

```text
https://YOUR_NGROK_URL/api/webhooks/calendly
```

Do not configure Calendly with `127.0.0.1`; Calendly cannot reach your local machine without a public tunnel.

## Matching Bookings to Calls

For best matching, include the CAPTURE `callId` in the Calendly link Zapier sends to the caller. A simple MVP option is to add it as UTM content:

```text
https://calendly.com/rapidfix-demo/leak-repair?utm_content=CALL_ID&utm_source=BUSINESS_ID
```

The Calendly webhook parser looks for:

- `tracking.utm_content` as `callId`
- `tracking.utm_source` or `tracking.utm_campaign` as `businessId`
- fallback custom questions named like `Call ID` and `Business ID`

## Notes

This MVP only tracks Calendly events after the caller books. It does not call the Calendly Scheduling API to create bookings directly.
