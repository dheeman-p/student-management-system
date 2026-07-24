import jwt from 'jsonwebtoken';
import { config } from '../config';

/** Shape of the data embedded in every signed access token. */
export interface TokenPayload {
  id: string;
  role: string;
}

/** Access tokens are short-lived; clients must re-authenticate after this window. */
export const TOKEN_TTL = '1h';

/**
 * Signs a short-lived (1 hour) JWT containing the user's id and role.
 * Shared by any route that needs to issue an access token.
 */
export const signToken = (payload: TokenPayload): string =>
  jwt.sign(payload, config.jwtSecret, { expiresIn: TOKEN_TTL });

/** Verifies and decodes a previously issued access token. */
export const verifyToken = (token: string): TokenPayload =>
  jwt.verify(token, config.jwtSecret) as TokenPayload;
