import { Router, Request, Response } from 'express';
import { Attendance } from '../db/models/Attendance.js';
import { success, error } from '../utils/apiResponse.js';
import { auth, requireRole } from '../middleware/auth.js';

const router = Router();

// Get own attendance history (athlete)
router.get('/my', auth, requireRole('athlete'), async (req: Request, res: Response) => {
  try {
    const attendance = await Attendance.find({ athleteId: req.user!.userId })
      .populate('sessionId', 'title date startTime endTime')
      .sort({ checkedInAt: -1 });
    return success(res, attendance);
  } catch (err) {
    console.error('Get my attendance error:', err);
    return error(res, 'Failed to fetch attendance', 500);
  }
});

export default router;
