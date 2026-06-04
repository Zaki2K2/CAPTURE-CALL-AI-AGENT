import { Schema, model, InferSchemaType } from 'mongoose';

const BookingSchema = new Schema(
  {
    businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
    callId: { type: Schema.Types.ObjectId, ref: 'Call', index: true },
    calendlyEventUri: { type: String, index: true },
    inviteeUri: { type: String, index: true },
    inviteeName: { type: String, default: '' },
    inviteeEmail: { type: String, default: '' },
    eventName: { type: String, default: '' },
    bookingTime: { type: Date },
    status: { type: String, enum: ['booked', 'canceled'], required: true, index: true },
    rawPayload: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: true }
);

export type BookingDocument = InferSchemaType<typeof BookingSchema> & { _id: unknown };
export const Booking = model('Booking', BookingSchema);
