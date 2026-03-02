import { Router, Request, Response } from 'express';
import { GymSession } from '../db/models/GymSession.js';
import { Attendance } from '../db/models/Attendance.js';
import { success, error } from '../utils/apiResponse.js';
import { auth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createSessionSchema, updateSessionSchema } from '../validators/session.js';

const router = Router();

// Get upcoming sessions (next 7 days)
router.get('/upcoming', auth, async (_req: Request, res: Response) => {
  try {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const weekLater = new Date(now);
    weekLater.setDate(weekLater.getDate() + 7);

    const sessions = await GymSession.find({
      date: { $gte: now, $lte: weekLater },
      isActive: true,
    }).sort({ date: 1, startTime: 1 });

    return success(res, sessions);
  } catch (err) {
    console.error('Get upcoming sessions error:', err);
    return error(res, 'Failed to fetch sessions', 500);
  }
});

// Get single session
router.get('/:id', auth, async (req: Request, res: Response) => {
  try {
    const session = await GymSession.findById(req.params.id);
    if (!session || !session.isActive) {
      return error(res, 'Session not found', 404);
    }
    return success(res, session);
  } catch (err) {
    console.error('Get session error:', err);
    return error(res, 'Failed to fetch session', 500);
  }
});

// Create session (admin)
router.post('/', auth, requireRole('admin'), validate(createSessionSchema), async (req: Request, res: Response) => {
  try {
    const session = await GymSession.create({
      ...req.body,
      createdBy: req.user!.userId,
    });
    return success(res, session, 201);
  } catch (err) {
    console.error('Create session error:', err);
    return error(res, 'Failed to create session', 500);
  }
});

// Update session (admin)
router.put('/:id', auth, requireRole('admin'), validate(updateSessionSchema), async (req: Request, res: Response) => {
  try {
    const session = await GymSession.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!session) {
      return error(res, 'Session not found', 404);
    }
    return success(res, session);
  } catch (err) {
    console.error('Update session error:', err);
    return error(res, 'Failed to update session', 500);
  }
});

// Soft-delete session (admin)
router.delete('/:id', auth, requireRole('admin'), async (req: Request, res: Response) => {
  try {
    const session = await GymSession.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!session) {
      return error(res, 'Session not found', 404);
    }
    return success(res, { message: 'Session deleted' });
  } catch (err) {
    console.error('Delete session error:', err);
    return error(res, 'Failed to delete session', 500);
  }
});

// Get session attendees (admin)
router.get('/:id/attendees', auth, requireRole('admin'), async (req: Request, res: Response) => {
  try {
    const attendees = await Attendance.find({ sessionId: req.params.id })
      .populate('athleteId', 'name phone gender')
      .sort({ checkedInAt: 1 });
    return success(res, attendees);
  } catch (err) {
    console.error('Get attendees error:', err);
    return error(res, 'Failed to fetch attendees', 500);
  }
});

export default router;
