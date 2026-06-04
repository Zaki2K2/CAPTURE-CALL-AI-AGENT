import { Router } from 'express';
import { Call } from '../models/Call';
import { asyncHandler } from '../utils/asyncHandler';
import { HttpError } from '../utils/httpError';

export const callRouter = Router();

callRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const query = req.query.businessId ? { businessId: String(req.query.businessId) } : {};
    const calls = await Call.find(query).sort({ createdAt: -1 }).limit(200);
    res.json({ success: true, calls });
  })
);

callRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const call = await Call.findById(req.params.id);
    if (!call) {
      throw new HttpError(404, 'Call not found');
    }

    res.json({ success: true, call });
  })
);
