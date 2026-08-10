// FILE: backend/src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

/** Express Request extended with the authenticated user's id, set by `protect`. */
export interface AuthenticatedRequest extends Request {
  userId?: string;
}

interface JwtPayloadWithSubject {
  sub: string;
}

/**
 * Route guard: requires a valid `Authorization: Bearer <token>` header signed
 * with `JWT_SECRET`. Populates `req.userId` from the token subject on success.
 * Mounted on `/students/*` and `/auth/me` — both of which the frontend's
 * `api/client.ts` calls with the stored bearer token.
 */
export const protect = (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Authentication token missing' });
    return;
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    res.status(500).json({ message: 'Server misconfigured: JWT_SECRET is not set' });
    return;
  }

  const token = header.slice('Bearer '.length);

  try {
    const payload = jwt.verify(token, secret) as JwtPayloadWithSubject;
    req.userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};
