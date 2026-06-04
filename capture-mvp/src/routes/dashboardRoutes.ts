import { Router } from 'express';
import { Booking } from '../models/Booking';
import { Call } from '../models/Call';
import { asyncHandler } from '../utils/asyncHandler';

export const dashboardRouter = Router();

dashboardRouter.get(
  '/summary',
  asyncHandler(async (_req, res) => {
    const [
      totalCalls,
      leadsCaptured,
      bookingLinksSent,
      bookingsCompleted,
      emergencyCalls,
      canceledBookings
    ] = await Promise.all([
      Call.countDocuments(),
      Call.countDocuments({ callerPhone: { $ne: '' } }),
      Call.countDocuments({ calendlyLinkSent: true }),
      Booking.countDocuments({ status: 'booked' }),
      Call.countDocuments({ urgency: 'emergency' }),
      Booking.countDocuments({ status: 'canceled' })
    ]);

    res.json({
      success: true,
      summary: {
        totalCalls,
        leadsCaptured,
        bookingLinksSent,
        bookingsCompleted,
        emergencyCalls,
        canceledBookings
      }
    });
  })
);
