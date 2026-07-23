import jwt from 'jsonwebtoken';

/**
 * Shape of the JWT payload issued by the external auth provider.
 * `sub` is treated as the stable external auth identifier (authId).
 */
export interface AuthTokenPayload {
  sub: string;
  email?: string;
  [key: string]: unknown;
}

export interface ExternalLoginResult {
  token: string;
}

const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL ?? 'http://localhost:4000';
const AUTH_JWT_SECRET = process.env.AUTH_JWT_SECRET ?? 'dev-insecure-secret';

/**
 * Proxy credentials to the external authentication service to obtain a JWT.
 * Throws an Error with a `status` property on non-2xx responses so callers can
 * map it to an HTTP status code.
 */
export async function loginToExternalAuth(
  email: string,
  password: string,
): Promise<ExternalLoginResult> {
  const res = await fetch(`${AUTH_SERVICE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    const err = new Error('Invalid credentials') as Error & { status?: number };
    err.status = res.status === 401 ? 401 : 502;
    throw err;
  }

  const data = (await res.json()) as { token?: string; accessToken?: string };
  const token = data.token ?? data.accessToken;
  if (!token) {
    const err = new Error('Auth service did not return a token') as Error & { status?: number };
    err.status = 502;
    throw err;
  }
  return { token };
}

/**
 * Verify a JWT issued by the external auth provider and return its payload.
 * Throws if the token is missing/invalid/expired.
 */
export function verifyToken(token: string): AuthTokenPayload {
  const payload = jwt.verify(token, AUTH_JWT_SECRET) as AuthTokenPayload;
  return payload;
}
