import { Schema, model, InferSchemaType } from 'mongoose';

const CallSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    vapiCallId: { type: String, index: true },
    callerName: { type: String, default: '' },
    callerPhone: { type: String, default: '' },
    serviceType: { type: String, default: '' },
    intent: {
      type: String,
      enum: ['booking', 'quote', 'faq', 'emergency', 'spam', 'callback', 'unknown'],
      default: 'unknown',
      index: true
    },
    urgency: {
      type: String,
      enum: ['low', 'normal', 'high', 'emergency'],
      default: 'normal',
      index: true
    },
    location: { type: String, default: '' },
    summary: { type: String, default: '' },
    transcript: { type: String, default: '' },
    recordingUrl: { type: String, default: '' },
    calendlyLinkSent: { type: Boolean, default: false },
    selectedCalendlyLink: { type: String, default: '' },
    bookingStatus: {
      type: String,
      enum: ['not_sent', 'sent', 'booked', 'canceled'],
      default: 'not_sent',
      index: true
    },
    emergencyAlertSent: { type: Boolean, default: false },
    rawPayload: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

export type CallDocument = InferSchemaType<typeof CallSchema> & { _id: unknown };
export const Call = model('Call', CallSchema);
