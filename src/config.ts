import * as dotenv from 'dotenv';

// Loaded here (rather than relying on the entrypoint) so that config is
// self-sufficient no matter which module imports it first.
dotenv.config();

const DEFAULT_DEV_JWT_SECRET = 'insecure-dev-secret-do-not-use-in-production';

if (!process.env.JWT_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('JWT_SECRET must be set when NODE_ENV=production');
}

export const config = {
  port: process.env.PORT || 3000,
  dbUrl: process.env.DB_URL,
  /** Secret used to sign/verify JWTs. Falls back to a dev-only value outside production. */
  jwtSecret: process.env.JWT_SECRET || DEFAULT_DEV_JWT_SECRET,
};

export default config;
