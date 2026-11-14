import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { createError } from './errors';
import { findUserById } from '../users/users.dal';

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: any;
    }
  }
}

export const protect = async (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(createError('Not authorized, no token', 401));
  }

  const token = authHeader.split(' ')[1];
  try {
    const secret = process.env.JWT_SECRET || 'supersecretjwtkey_makin_movies_2026_dev';
    const decoded = jwt.verify(token, secret) as { id: string; role: string };
    const user = await findUserById(decoded.id);
    if (!user) return next(createError('User not found', 401));
    req.user = user;
    next();
  } catch (err) {
    next(createError('Not authorized, token failed', 401));
  }
};

export const restrictToAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(createError('Access denied: Admins only', 403));
  }
  next();
};
