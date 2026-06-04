# Manual Verification Checklist

Run these from `C:/Fixfirst/CAPTURE/capture-mvp`.

## Local Checks

- `npm run build`
- `npm test`
- `npm run lint`
- `npm run seed`
- `npm run dev` or `npm start`
- `GET http://127.0.0.1:3001/health`

## Vapi Webhook

- POST normal Vapi call example to `/api/webhooks/vapi/call-ended`.
- Confirm response has `emergency: false`.
- Confirm `calendlyLink` is the Leak Repair link.
- Confirm `messageToCaller`, `messageToOwner`, and `emergencyMessageToOwner` are present.
- Confirm call is saved with `GET /api/calls/:id`.

## Emergency Vapi Webhook

- POST emergency Vapi call example to `/api/webhooks/vapi/call-ended`.
- Confirm response has `emergency: true`.
- Confirm `urgency` is `emergency`.
- Confirm normal booking link is not sent.
- Confirm `emergencyMessageToOwner` says to call back immediately.

## Zapier Delivery

- Leave `ZAPIER_CALL_ENDED_WEBHOOK_URL` empty and confirm webhook response still succeeds.
- Set `ZAPIER_CALL_ENDED_WEBHOOK_URL` to a Zapier Catch Hook URL.
- POST a normal Vapi call and confirm Zapier receives the payload.
- Temporarily set an invalid Zapier URL and confirm the main API response still succeeds.
- Check `FailureLog` records failed Zapier delivery attempts.

## Calendly Webhook

- Replace `REPLACE_WITH_CALL_ID_FROM_VAPI_RESPONSE` in the Calendly examples with a real Vapi response `callId`.
- POST `docs/examples/calendly-invitee-created.json`.
- Confirm the call `bookingStatus` becomes `booked`.
- POST `docs/examples/calendly-invitee-canceled.json`.
- Confirm the call `bookingStatus` becomes `canceled`.

## Dashboard

- `GET http://127.0.0.1:3001/api/dashboard/summary`
- Confirm total calls, booking links sent, completed bookings, emergency calls, and canceled bookings reflect the manual tests.

## Public URL

- Run `ngrok http 3001`.
- Use the HTTPS ngrok URL for Vapi, Zapier, and Calendly.
- Do not use `127.0.0.1` directly in Vapi, Zapier, or Calendly; external services cannot reach your local loopback address.
