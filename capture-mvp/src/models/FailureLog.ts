import { Schema, model, InferSchemaType } from 'mongoose';

const FailureLogSchema = new Schema(
  {
    source: { type: String, required: true, index: true },
    eventType: { type: String, required: true, index: true },
    message: { type: String, required: true },
    rawPayload: { type: Schema.Types.Mixed, default: {} }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type FailureLogDocument = InferSchemaType<typeof FailureLogSchema> & { _id: unknown };
export const FailureLog = model('FailureLog', FailureLogSchema);
