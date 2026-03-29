import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth.middleware';

export const allowRoles = (roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const user = req.user;

    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    next();
  };
};