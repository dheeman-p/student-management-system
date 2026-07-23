import { NextFunction, Request, Response } from 'express';
import { verifyToken, AuthTokenPayload } from '../services/authService';

// Augment Express Request with the decoded auth context.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth?: AuthTokenPayload;
    }
  }
}

/**
 * Requires a valid `Authorization: Bearer <jwt>` header. On success the decoded
 * token payload is attached to `req.auth`; otherwise a 401 is returned.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization ?? '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    res.status(401).json({ message: 'Missing or malformed Authorization header' });
    return;
  }

  try {
    req.auth = verifyToken(token);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}
