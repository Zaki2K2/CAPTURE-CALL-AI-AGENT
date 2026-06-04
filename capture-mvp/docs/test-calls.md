# Test Calls

Use the seeded RapidFix Plumbing business, then place or simulate these Vapi calls.

Local server:

```text
http://127.0.0.1:3001
```

External services cannot call `127.0.0.1` directly. For Vapi, Zapier, or Calendly, expose the local server with:

```bash
ngrok http 3001
```

Then configure:

```text
https://YOUR_NGROK_URL/api/webhooks/vapi/call-ended
https://YOUR_NGROK_URL/api/webhooks/calendly
```

## Curl Examples

Normal Vapi call:

```bash
curl -X POST http://127.0.0.1:3001/api/webhooks/vapi/call-ended \
  -H "Content-Type: application/json" \
  --data @docs/examples/vapi-normal-call.json
```

Emergency Vapi call:

```bash
curl -X POST http://127.0.0.1:3001/api/webhooks/vapi/call-ended \
  -H "Content-Type: application/json" \
  --data @docs/examples/vapi-emergency-call.json
```

Calendly invitee created:

```bash
curl -X POST http://127.0.0.1:3001/api/webhooks/calendly \
  -H "Content-Type: application/json" \
  --data @docs/examples/calendly-invitee-created.json
```

Calendly invitee canceled:

```bash
curl -X POST http://127.0.0.1:3001/api/webhooks/calendly \
  -H "Content-Type: application/json" \
  --data @docs/examples/calendly-invitee-canceled.json
```

Use business ID `6a214a831bc4a45c991ba6ef` in local examples.

## Normal Booking

Caller: Alex Reed  
Phone: +15551234567  
Service: Drain Cleaning  
Location: Springfield  
Summary: Caller has a slow kitchen sink drain and wants an appointment this week.  
Expected result: CAPTURE sends the Drain Cleaning Calendly link and `bookingStatus` is `sent`.

## Quote Request

Caller: Morgan Lee  
Phone: +15557654321  
Service: Water Heater Repair  
Summary: Caller wants a quote for a noisy water heater.  
Expected result: CAPTURE sends the Water Heater Repair Calendly link. Intent can be `quote`.

## Emergency

Caller: Taylor Smith  
Phone: +15559876543  
Service: Leak Repair  
Summary: Caller says a pipe burst and there is water everywhere.  
Expected result: `emergency` is true, `urgency` is `emergency`, no normal booking link is sent, and the owner alert message is urgent.

## Unknown Service

Caller: Casey Patel  
Phone: +15553456789  
Service: Bathroom remodel  
Summary: Caller wants to discuss plumbing work for a remodel.  
Expected result: CAPTURE uses the default General Callback Calendly link.

## Spam

Caller: Unknown  
Summary: Caller tries to sell advertising.  
Expected result: intent is `spam`; owner can choose whether Zapier filters it out.
