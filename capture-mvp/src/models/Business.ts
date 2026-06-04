import { Schema, model, InferSchemaType } from 'mongoose';

const ServiceSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    calendlyLink: { type: String, required: true, trim: true },
    isEmergencyEligible: { type: Boolean, default: false }
  },
  { _id: false }
);

const BusinessSchema = new Schema(
  {
    businessName: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    ownerPhone: { type: String, required: true, trim: true },
    ownerEmail: { type: String, required: true, trim: true },
    industry: { type: String, required: true, trim: true },
    businessHours: { type: String, default: '' },
    serviceAreas: [{ type: String, trim: true }],
    services: { type: [ServiceSchema], default: [] },
    emergencyKeywords: [{ type: String, trim: true }],
    defaultCalendlyLink: { type: String, required: true, trim: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active', index: true }
  },
  { timestamps: true }
);

export type BusinessDocument = InferSchemaType<typeof BusinessSchema> & { _id: unknown };
export const Business = model('Business', BusinessSchema);
