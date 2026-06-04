import { CallIntent, CallUrgency } from '../types/domain';

export interface NotificationInput {
  businessName: string;
  callerName: string;
  callerPhone: string;
  serviceType: string;
  intent: CallIntent;
  urgency: CallUrgency;
  location: string;
  summary: string;
  calendlyLink: string;
  emergency: boolean;
}

export interface NotificationMessages {
  messageToCaller: string;
  messageToOwner: string;
  emergencyMessageToOwner: string;
}

function valueOrFallback(value: string, fallback: string): string {
  return value?.trim() || fallback;
}

export function buildNotificationMessages(input: NotificationInput): NotificationMessages {
  const callerName = valueOrFallback(input.callerName, 'Caller');
  const callerPhone = valueOrFallback(input.callerPhone, 'Unknown');
  const serviceType = valueOrFallback(input.serviceType, 'General Callback');
  const location = valueOrFallback(input.location, 'Not provided');
  const summary = valueOrFallback(input.summary, 'No summary provided.');
  const action = input.emergency
    ? 'Call back immediately.'
    : input.calendlyLink
      ? 'Booking link sent.'
      : 'Owner follow-up needed.';

  const messageToCaller = input.emergency
    ? `Hi ${callerName}, ${input.businessName} received your urgent request. The owner will be alerted immediately.`
    : input.calendlyLink
      ? `Hi ${callerName}, thanks for calling ${input.businessName}. You can book your ${serviceType} appointment here: ${input.calendlyLink}`
      : `Hi ${callerName}, thanks for calling ${input.businessName}. The owner will follow up shortly.`;

  const messageToOwner = [
    `New CAPTURE lead for ${input.businessName}.`,
    `Caller: ${callerName}`,
    `Phone: ${callerPhone}`,
    `Service: ${serviceType}`,
    `Intent: ${input.intent}`,
    `Urgency: ${input.urgency}`,
    `Location: ${location}`,
    `Summary: ${summary}`,
    `Action: ${action}`
  ].join('\n');

  const emergencyMessageToOwner = [
    `URGENT CAPTURE CALL for ${input.businessName}.`,
    `Caller: ${callerName}`,
    `Phone: ${callerPhone}`,
    `Service: ${serviceType}`,
    `Location: ${location}`,
    `Summary: ${summary}`,
    'Action: Call back immediately.'
  ].join('\n');

  return {
    messageToCaller,
    messageToOwner,
    emergencyMessageToOwner
  };
}
