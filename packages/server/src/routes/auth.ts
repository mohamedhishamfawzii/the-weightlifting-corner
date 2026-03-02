import { Router, Request, Response } from 'express';
import { User } from '../db/models/User.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';
import { success, error } from '../utils/apiResponse.js';
import { validate } from '../middleware/validate.js';
import { auth } from '../middleware/auth.js';
import { registerSchema, loginSchema } from '../validators/auth.js';

const router = Router();

router.post('/register', validate(registerSchema), async (req: Request, res: Response) => {
  try {
    const { phone, password, name, gender } = req.body;
    const existing = await User.findOne({ phone });
    if (existing) {
      return error(res, 'Phone number already registered', 409);
    }
    const hashed = await hashPassword(password);
    const user = await User.create({ phone, password: hashed, name, gender, role: 'athlete' });
    const token = signToken({ userId: user._id as string, role: 'athlete' });
    return success(res, {
      token,
      user: { _id: user._id, phone: user.phone, name: user.name, gender: user.gender, role: user.role, isActive: user.isActive },
    }, 201);
  } catch (err) {
    console.error('Register error:', err);
    return error(res, 'Registration failed', 500);
  }
});

router.post('/login', validate(loginSchema), async (req: Request, res: Response) => {
  try {
    const { phone, password } = req.body;
    const user = await User.findOne({ phone });
    if (!user) {
      return error(res, 'Invalid credentials', 401);
    }
    const valid = await comparePassword(password, user.password);
    if (!valid) {
      return error(res, 'Invalid credentials', 401);
    }
    if (!user.isActive) {
      return error(res, 'Account is deactivated', 403);
    }
    const token = signToken({ userId: user._id as string, role: user.role });
    return success(res, {
      token,
      user: { _id: user._id, phone: user.phone, name: user.name, gender: user.gender, role: user.role, isActive: user.isActive },
    });
  } catch (err) {
    console.error('Login error:', err);
    return error(res, 'Login failed', 500);
  }
});

router.get('/me', auth, async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user!.userId).select('-password');
    if (!user) {
      return error(res, 'User not found', 404);
    }
    return success(res, user);
  } catch (err) {
    console.error('Me error:', err);
    return error(res, 'Failed to fetch profile', 500);
  }
});

export default router;
