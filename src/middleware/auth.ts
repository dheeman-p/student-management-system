import { Request, Response, NextFunction } from 'express';
import { verifyToken, TokenPayload } from '../utils/jwt';

/** Request augmented with the decoded JWT payload once authenticated. */
export interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}

const UNAUTHORIZED_MESSAGE = 'Missing or invalid authorization token';

/**
 * Express middleware that verifies the `Authorization: Bearer <token>` header
 * using the shared token utility (see utils/jwt.ts). Rejects the request with
 * 401 when the header is missing, malformed, or the token is invalid/expired.
 * On success, attaches the decoded payload to `req.user` and calls `next()`.
 */
export const authenticate = (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ message: UNAUTHORIZED_MESSAGE });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();

  if (!token) {
    res.status(401).json({ message: UNAUTHORIZED_MESSAGE });
    return;
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch (error) {
    // Covers both malformed/invalid signatures and expired tokens
    // (jsonwebtoken throws JsonWebTokenError / TokenExpiredError for these).
    res.status(401).json({ message: UNAUTHORIZED_MESSAGE });
  }
};

export default authenticate;
