import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt.js';
import { error } from '../utils/apiResponse.js';
import { User } from '../db/models/User.js';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload & { _id: string };
    }
  }
}

export async function auth(req: Request, res: Response, next: NextFunction) {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
      return error(res, 'No token provided', 401);
    }
    const token = header.slice(7);
    const payload = verifyToken(token);
    const user = await User.findById(payload.userId).select('-password');
    if (!user || !user.isActive) {
      return error(res, 'User not found or inactive', 401);
    }
    req.user = { userId: payload.userId, role: payload.role, _id: payload.userId };
    next();
  } catch {
    return error(res, 'Invalid token', 401);
  }
}

export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return error(res, 'Insufficient permissions', 403);
    }
    next();
  };
}
