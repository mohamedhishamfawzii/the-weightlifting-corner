import { Router, Request, Response } from 'express';
import { User } from '../db/models/User.js';
import { Attendance } from '../db/models/Attendance.js';
import { success, error } from '../utils/apiResponse.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = Router();

// List all athletes (admin)
router.get('/', auth, requireRole('admin'), async (_req: Request, res: Response) => {
  try {
    const athletes = await User.find({ role: 'athlete' })
      .select('-password')
      .sort({ createdAt: -1 });
    return success(res, athletes);
  } catch (err) {
    console.error('List athletes error:', err);
    return error(res, 'Failed to fetch athletes', 500);
  }
});

// Get athlete detail (admin)
router.get('/:id', auth, requireRole('admin'), async (req: Request, res: Response) => {
  try {
    const athlete = await User.findOne({ _id: req.params.id, role: 'athlete' }).select('-password');
    if (!athlete) {
      return error(res, 'Athlete not found', 404);
    }
    return success(res, athlete);
  } catch (err) {
    console.error('Get athlete error:', err);
    return error(res, 'Failed to fetch athlete', 500);
  }
});

// Get athlete attendance history (admin)
router.get('/:id/attendance', auth, requireRole('admin'), async (req: Request, res: Response) => {
  try {
    const attendance = await Attendance.find({ athleteId: req.params.id })
      .populate('sessionId', 'title date startTime endTime')
      .sort({ checkedInAt: -1 });
    return success(res, attendance);
  } catch (err) {
    console.error('Get athlete attendance error:', err);
    return error(res, 'Failed to fetch attendance', 500);
  }
});

export default router;
