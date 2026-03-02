import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { QrToken } from '../db/models/QrToken.js';
import { GymSession } from '../db/models/GymSession.js';
import { Subscription } from '../db/models/Subscription.js';
import { Attendance } from '../db/models/Attendance.js';
import { User } from '../db/models/User.js';
import { success, error } from '../utils/apiResponse.js';
import { auth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { generateQrSchema, validateQrSchema } from '../validators/qr.js';
import { config } from '../config.js';

const router = Router();

// Generate QR token (athlete)
router.post('/generate', auth, requireRole('athlete'), validate(generateQrSchema), async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.body;
    const athleteId = req.user!.userId;

    // Check session exists and is active
    const session = await GymSession.findOne({ _id: sessionId, isActive: true });
    if (!session) {
      return error(res, 'Session not found', 404);
    }

    // Check active subscription
    const subscription = await Subscription.findOne({
      athleteId,
      status: 'active',
    });
    if (!subscription) {
      return error(res, 'No active subscription', 403);
    }

    // Monthly: check not expired
    if (subscription.type === 'monthly' && subscription.endDate && new Date(subscription.endDate) < new Date()) {
      subscription.status = 'expired';
      await subscription.save();
      return error(res, 'Subscription has expired', 403);
    }

    // Session-based: check remaining
    if (subscription.type === 'session_based' && (subscription.remainingSessions ?? 0) <= 0) {
      subscription.status = 'expired';
      await subscription.save();
      return error(res, 'No remaining sessions', 403);
    }

    // Check not already checked in
    const existingAttendance = await Attendance.findOne({ athleteId, sessionId });
    if (existingAttendance) {
      return error(res, 'Already checked in to this session', 409);
    }

    // Generate token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + config.qrTokenTtlMinutes * 60 * 1000);

    const qrToken = await QrToken.create({
      athleteId,
      sessionId,
      token,
      expiresAt,
    });

    return success(res, {
      token: qrToken.token,
      expiresAt: qrToken.expiresAt,
    }, 201);
  } catch (err) {
    console.error('Generate QR error:', err);
    return error(res, 'Failed to generate QR code', 500);
  }
});

// Validate QR token and check in (admin)
router.post('/validate', auth, requireRole('admin'), validate(validateQrSchema), async (req: Request, res: Response) => {
  try {
    const { token } = req.body;

    // Find and validate token
    const qrToken = await QrToken.findOne({ token, used: false });
    if (!qrToken) {
      return error(res, 'Invalid or already used token', 400);
    }

    if (new Date(qrToken.expiresAt) < new Date()) {
      return error(res, 'Token has expired', 400);
    }

    // Get athlete info
    const athlete = await User.findById(qrToken.athleteId).select('-password');
    if (!athlete) {
      return error(res, 'Athlete not found', 404);
    }

    // Check subscription
    const subscription = await Subscription.findOne({
      athleteId: qrToken.athleteId,
      status: 'active',
    });
    if (!subscription) {
      return error(res, 'No active subscription for this athlete', 403);
    }

    // Check not already checked in
    const existingAttendance = await Attendance.findOne({
      athleteId: qrToken.athleteId,
      sessionId: qrToken.sessionId,
    });
    if (existingAttendance) {
      return error(res, 'Athlete already checked in', 409);
    }

    // Decrement session count if session-based
    if (subscription.type === 'session_based') {
      if ((subscription.remainingSessions ?? 0) <= 0) {
        return error(res, 'No remaining sessions', 403);
      }
      subscription.remainingSessions = (subscription.remainingSessions ?? 0) - 1;
      if (subscription.remainingSessions <= 0) {
        subscription.status = 'expired';
      }
      await subscription.save();
    }

    // Create attendance record
    await Attendance.create({
      athleteId: qrToken.athleteId,
      sessionId: qrToken.sessionId,
      subscriptionId: subscription._id,
      checkedInAt: new Date(),
      checkedInBy: req.user!.userId,
    });

    // Increment session count
    await GymSession.findByIdAndUpdate(qrToken.sessionId, { $inc: { currentCount: 1 } });

    // Mark token as used
    qrToken.used = true;
    qrToken.usedAt = new Date();
    await qrToken.save();

    return success(res, {
      message: 'Check-in successful',
      athlete: { name: athlete.name, phone: athlete.phone },
      sessionId: qrToken.sessionId,
    });
  } catch (err) {
    console.error('Validate QR error:', err);
    return error(res, 'Failed to validate QR code', 500);
  }
});

export default router;
