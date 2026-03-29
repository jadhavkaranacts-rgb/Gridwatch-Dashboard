// src/middleware/auth.middleware.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { verifyToken } from '../../src/utils/jwt';

export interface AuthRequest extends Request {
  user?: any;
}

export const authMiddleware = (req: any, res: Response, next: NextFunction) => {
  try {
   const authHeader = req.headers.authorization;
   const token = authHeader?.includes(' ') 
    ? authHeader.split(' ')[1]    // "Bearer token..."
    : authHeader;      
    console.log('Authorization header:', req.headers.authorization);
    console.log('Extracted token:', token);
    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // const decoded = jwt.verify(token, process.env.JWT_SECRET as string);

    const decoded = verifyToken(token);

    req.user = decoded; // 👈 attach user to request

    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};