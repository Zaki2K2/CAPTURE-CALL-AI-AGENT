import { Router } from 'express';
import { Types } from 'mongoose';
import { Business } from '../models/Business';
import { Call } from '../models/Call';
import { FailureLog } from '../models/FailureLog';
import { requireWebhookSecurity } from '../middleware/webhookSecurity';
import { selectCalendlyLink } from '../services/calendlyLinkService';
import { upsertBookingFromCalendly } from '../services/calendlyWebhookService';
import { detectEmergency } from '../services/emergencyDetectionService';
import { buildNotificationMessages } from '../services/notificationService';
import { parseVapiCallEndedPayload } from '../services/vapiParser';
import { sendCallEndedToZapierInBackground } from '../services/zapierWebhookService';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';

export const webhookRouter = Router();

webhookRouter.post(
  '/vapi/call-ended',
  requireWebhookSecurity('vapi'),
  asyncHandler(async (req, res) => {
    const parsed = parseVapiCallEndedPayload(req.body);

    if (!parsed.businessId) {
      await FailureLog.create({
        source: 'vapi',
        eventType: 'call-ended',
        message: 'Missing businessId in Vapi payload',
        rawPayload: req.body
      });
      throw new HttpError(400, 'Missing businessId');
    }

    if (!Types.ObjectId.isValid(parsed.businessId)) {
      await FailureLog.create({
        source: 'vapi',
        eventType: 'call-ended',
        message: `Invalid businessId in Vapi payload: ${parsed.businessId}`,
        rawPayload: req.body
      });
      throw new HttpError(400, 'Invalid businessId');
    }

    const business = await Business.findById(parsed.businessId);
    if (!business || business.status !== 'active') {
      await FailureLog.create({
        source: 'vapi',
        eventType: 'call-ended',
        message: `Business not found or inactive: ${parsed.businessId}`,
        rawPayload: req.body
      });
      throw new HttpError(404, 'Business not found or inactive');
    }

    const preliminarySelection = selectCalendlyLink(business, parsed.serviceType, false);
    const emergencyResult = detectEmergency(business, {
      intent: parsed.intent,
      urgency: parsed.urgency,
      summary: parsed.summary,
      transcript: parsed.transcript,
      service: preliminarySelection.matchedService
    });
    const finalSelection = selectCalendlyLink(business, parsed.serviceType, emergencyResult.emergency);
    const calendlyLinkSent = Boolean(finalSelection.calendlyLink);

    const call = await Call.create({
      businessId: business._id,
      vapiCallId: parsed.vapiCallId,
      callerName: parsed.callerName,
      callerPhone: parsed.callerPhone,
      serviceType: parsed.serviceType,
      intent: parsed.intent,
      urgency: emergencyResult.urgency,
      location: parsed.location,
      summary: parsed.summary,
      transcript: parsed.transcript,
      recordingUrl: parsed.recordingUrl,
      calendlyLinkSent,
      selectedCalendlyLink: finalSelection.calendlyLink,
      bookingStatus: calendlyLinkSent ? 'sent' : 'not_sent',
      emergencyAlertSent: emergencyResult.emergency,
      rawPayload: req.body
    });

    const messages = buildNotificationMessages({
      businessName: business.businessName,
      callerName: parsed.callerName,
      callerPhone: parsed.callerPhone,
      serviceType: parsed.serviceType,
      intent: parsed.intent,
      urgency: emergencyResult.urgency,
      location: parsed.location,
      summary: parsed.summary,
      calendlyLink: finalSelection.calendlyLink,
      emergency: emergencyResult.emergency
    });

    const responsePayload = {
      success: true,
      callId: String(call._id),
      businessId: String(business._id),
      callerName: parsed.callerName,
      callerPhone: parsed.callerPhone,
      serviceType: parsed.serviceType,
      intent: parsed.intent,
      urgency: emergencyResult.urgency,
      emergency: emergencyResult.emergency,
      calendlyLink: finalSelection.calendlyLink,
      summary: parsed.summary,
      ownerPhone: business.ownerPhone,
      ownerEmail: business.ownerEmail,
      messageToCaller: messages.messageToCaller,
      messageToOwner: messages.messageToOwner,
      emergencyMessageToOwner: messages.emergencyMessageToOwner
    };

    res.status(201).json(responsePayload);
    sendCallEndedToZapierInBackground(responsePayload);
  })
);

webhookRouter.post(
  '/calendly',
  requireWebhookSecurity('calendly'),
  asyncHandler(async (req, res) => {
    let result;

    try {
      result = await upsertBookingFromCalendly(req.body);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown Calendly webhook error';
      await FailureLog.create({
        source: 'calendly',
        eventType: req.body?.event || req.body?.eventType || 'unknown',
        message,
        rawPayload: req.body
      });
      throw new HttpError(400, 'Calendly webhook could not be processed');
    }

    if (!result.handled) {
      await FailureLog.create({
        source: 'calendly',
        eventType: result.parsed.eventType || 'unknown',
        message: `Calendly webhook was not handled: ${result.reason ?? 'unknown_reason'}`,
        rawPayload: req.body
      });

      res.status(202).json({
        success: true,
        handled: false,
        eventType: result.parsed.eventType,
        reason: result.reason ?? 'unknown_reason'
      });
      return;
    }

    res.json({
      success: true,
      handled: true,
      eventType: result.parsed.eventType,
      status: result.parsed.status,
      bookingId: result.booking ? String(result.booking._id) : undefined
    });
  })
);
