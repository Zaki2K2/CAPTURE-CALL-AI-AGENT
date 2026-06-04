import { Types } from 'mongoose';
import { Booking } from '../models/Booking';
import { Business } from '../models/Business';
import { Call } from '../models/Call';
import { CalendlyBookingStatus } from '../types/domain';
import { firstString, normalizeText } from '../utils/normalize';

export interface ParsedCalendlyWebhook {
  eventType: string;
  status: CalendlyBookingStatus | null;
  callId: string;
  businessId: string;
  calendlyEventUri: string;
  inviteeUri: string;
  inviteeName: string;
  inviteeEmail: string;
  eventName: string;
  bookingTime?: Date;
}

export function calendlyEventStatus(eventType: string): CalendlyBookingStatus | null {
  if (eventType === 'invitee.created') {
    return 'booked';
  }

  if (eventType === 'invitee.canceled') {
    return 'canceled';
  }

  return null;
}

function findAnswer(payload: any, label: string): string {
  const answers = payload?.questions_and_answers ?? payload?.questionsAndAnswers ?? [];
  const normalizedLabel = normalizeText(label).replace(/\s/g, '');
  const matched = answers.find((answer: any) =>
    normalizeText(answer?.question).replace(/\s/g, '').includes(normalizedLabel)
  );
  return firstString(matched?.answer);
}

export function parseCalendlyWebhook(payload: any): ParsedCalendlyWebhook {
  const eventType = firstString(payload?.event, payload?.eventType);
  const invitee = payload?.payload ?? payload?.invitee ?? {};
  const event = invitee?.scheduled_event ?? invitee?.event ?? {};
  const tracking = invitee?.tracking ?? {};
  const status = calendlyEventStatus(eventType);

  return {
    eventType,
    status,
    callId: firstString(tracking?.utm_content, tracking?.salesforce_uuid, findAnswer(invitee, 'callid')),
    businessId: firstString(
      tracking?.utm_source,
      tracking?.utm_campaign,
      invitee?.businessId,
      payload?.businessId,
      findAnswer(invitee, 'businessid')
    ),
    calendlyEventUri: firstString(event?.uri, invitee?.event_uri, payload?.calendlyEventUri),
    inviteeUri: firstString(invitee?.uri, payload?.inviteeUri),
    inviteeName: firstString(invitee?.name, payload?.inviteeName),
    inviteeEmail: firstString(invitee?.email, payload?.inviteeEmail),
    eventName: firstString(event?.name, payload?.eventName),
    bookingTime: firstString(event?.start_time, payload?.bookingTime)
      ? new Date(firstString(event?.start_time, payload?.bookingTime))
      : undefined
  };
}

export async function upsertBookingFromCalendly(payload: any) {
  const parsed = parseCalendlyWebhook(payload);

  if (!parsed.status) {
    return { handled: false, parsed, reason: 'unsupported_event' };
  }

  const call =
    parsed.callId && Types.ObjectId.isValid(parsed.callId) ? await Call.findById(parsed.callId) : null;

  const businessId = parsed.businessId || call?.businessId;
  if (!businessId) {
    return { handled: false, parsed, reason: 'missing_business_id' };
  }

  if (!Types.ObjectId.isValid(String(businessId))) {
    return { handled: false, parsed, reason: 'invalid_business_id' };
  }

  const businessExists = await Business.exists({ _id: businessId, status: 'active' });
  if (!businessExists) {
    return { handled: false, parsed, reason: 'business_not_found_or_inactive' };
  }

  const booking = await Booking.findOneAndUpdate(
    {
      $or: [
        { inviteeUri: parsed.inviteeUri || '__missing_invitee__' },
        { calendlyEventUri: parsed.calendlyEventUri || '__missing_event__' }
      ]
    },
    {
      businessId,
      callId: call?._id,
      calendlyEventUri: parsed.calendlyEventUri,
      inviteeUri: parsed.inviteeUri,
      inviteeName: parsed.inviteeName,
      inviteeEmail: parsed.inviteeEmail,
      eventName: parsed.eventName,
      bookingTime: parsed.bookingTime,
      status: parsed.status,
      rawPayload: payload
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  if (call) {
    call.bookingStatus = parsed.status;
    await call.save();
  }

  return { handled: true, parsed, booking };
}
