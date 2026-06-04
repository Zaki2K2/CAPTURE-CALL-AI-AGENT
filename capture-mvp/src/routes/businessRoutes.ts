import { Router } from 'express';
import { z } from 'zod';
import { Business } from '../models/Business';
import { Call } from '../models/Call';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';

const serviceSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional().default(''),
  calendlyLink: z.string().url(),
  isEmergencyEligible: z.boolean().default(false)
});

const businessCreateSchema = z.object({
  businessName: z.string().min(1),
  ownerName: z.string().min(1),
  ownerPhone: z.string().min(1),
  ownerEmail: z.string().email(),
  industry: z.string().min(1),
  businessHours: z.string().optional().default(''),
  serviceAreas: z.array(z.string()).optional().default([]),
  services: z.array(serviceSchema).optional().default([]),
  emergencyKeywords: z.array(z.string()).optional().default([]),
  defaultCalendlyLink: z.string().url(),
  status: z.enum(['active', 'inactive']).optional().default('active')
});

const businessPatchSchema = businessCreateSchema.partial();

export const businessRouter = Router();

businessRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const input = businessCreateSchema.parse(req.body);
    const business = await Business.create(input);
    res.status(201).json({ success: true, business });
  })
);

businessRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const businesses = await Business.find().sort({ createdAt: -1 });
    res.json({ success: true, businesses });
  })
);

businessRouter.get(
  '/:businessId/calls',
  asyncHandler(async (req, res) => {
    const calls = await Call.find({ businessId: req.params.businessId }).sort({ createdAt: -1 });
    res.json({ success: true, calls });
  })
);

businessRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const business = await Business.findById(req.params.id);
    if (!business) {
      throw new HttpError(404, 'Business not found');
    }

    res.json({ success: true, business });
  })
);

businessRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const input = businessPatchSchema.parse(req.body);
    const business = await Business.findByIdAndUpdate(req.params.id, input, {
      new: true,
      runValidators: true
    });

    if (!business) {
      throw new HttpError(404, 'Business not found');
    }

    res.json({ success: true, business });
  })
);

businessRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const business = await Business.findByIdAndUpdate(
      req.params.id,
      { status: 'inactive' },
      { new: true }
    );

    if (!business) {
      throw new HttpError(404, 'Business not found');
    }

    res.json({ success: true, business });
  })
);
