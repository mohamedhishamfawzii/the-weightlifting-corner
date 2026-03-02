import { Router, Request, Response } from 'express';
import { Subscription } from '../db/models/Subscription.js';
import { User } from '../db/models/User.js';
import { success, error } from '../utils/apiResponse.js';
import { auth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createSubscriptionSchema, updateSubscriptionSchema } from '../validators/subscription.js';

const router = Router();

// Create subscription (admin)
router.post('/', auth, requireRole('admin'), validate(createSubscriptionSchema), async (req: Request, res: Response) => {
  try {
    const { athleteId, type, startDate, endDate, totalSessions } = req.body;

    const athlete = await User.findOne({ _id: athleteId, role: 'athlete' });
    if (!athlete) {
      return error(res, 'Athlete not found', 404);
    }

    // Deactivate existing active subscriptions
    await Subscription.updateMany(
      { athleteId, status: 'active' },
      { status: 'expired' }
    );

    const subData: Record<string, unknown> = {
      athleteId,
      type,
      status: 'active',
      assignedBy: req.user!.userId,
    };

    if (type === 'monthly') {
      subData.startDate = startDate ? new Date(startDate) : new Date();
      subData.endDate = endDate ? new Date(endDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    } else {
      subData.totalSessions = totalSessions || 10;
      subData.remainingSessions = totalSessions || 10;
    }

    const subscription = await Subscription.create(subData);
    return success(res, subscription, 201);
  } catch (err) {
    console.error('Create subscription error:', err);
    return error(res, 'Failed to create subscription', 500);
  }
});

// Get athlete's subscriptions (admin)
router.get('/athlete/:id', auth, requireRole('admin'), async (req: Request, res: Response) => {
  try {
    const subscriptions = await Subscription.find({ athleteId: req.params.id })
      .sort({ createdAt: -1 });
    return success(res, subscriptions);
  } catch (err) {
    console.error('Get athlete subscriptions error:', err);
    return error(res, 'Failed to fetch subscriptions', 500);
  }
});

// Get own subscription (athlete)
router.get('/my', auth, requireRole('athlete'), async (req: Request, res: Response) => {
  try {
    const subscriptions = await Subscription.find({ athleteId: req.user!.userId })
      .sort({ createdAt: -1 });
    return success(res, subscriptions);
  } catch (err) {
    console.error('Get my subscriptions error:', err);
    return error(res, 'Failed to fetch subscriptions', 500);
  }
});

// Update subscription (admin)
router.put('/:id', auth, requireRole('admin'), validate(updateSubscriptionSchema), async (req: Request, res: Response) => {
  try {
    const update: Record<string, unknown> = {};
    if (req.body.status) update.status = req.body.status;
    if (req.body.endDate) update.endDate = new Date(req.body.endDate);
    if (req.body.remainingSessions !== undefined) update.remainingSessions = req.body.remainingSessions;

    const subscription = await Subscription.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!subscription) {
      return error(res, 'Subscription not found', 404);
    }
    return success(res, subscription);
  } catch (err) {
    console.error('Update subscription error:', err);
    return error(res, 'Failed to update subscription', 500);
  }
});

export default router;
