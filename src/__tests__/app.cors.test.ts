import request from 'supertest';
import app from '../app';
import { config } from '../config';
import User from '../models/User';

/**
 * Regression coverage for the login-form CORS wiring bug: the Vite dev
 * server (config.frontendUrl, e.g. http://localhost:5173) calls the API on
 * a different origin/port than the Express server. Without CORS headers,
 * the browser blocks both the preflight OPTIONS request and the actual
 * POST /auth/login response, so the login form fails even though the
 * backend logic itself is correct.
 */
jest.mock('../models/User');

const mockedFindOne = User.findOne as unknown as jest.Mock;

describe('CORS configuration', () => {
  const origin = config.frontendUrl;

  beforeEach(() => {
    // No matching user — the login itself isn't under test here, only the
    // CORS headers on the response, so a quick 401 keeps this test fast.
    mockedFindOne.mockResolvedValue(null);
  });

  it('answers the browser preflight for POST /auth/login with the frontend origin allowed', async () => {
    const res = await request(app)
      .options('/auth/login')
      .set('Origin', origin)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'Content-Type');

    expect(res.status).toBeLessThan(300);
    expect(res.headers['access-control-allow-origin']).toBe(origin);
  });

  it('sets Access-Control-Allow-Origin on the actual login response so the browser does not block it', async () => {
    const res = await request(app)
      .post('/auth/login')
      .set('Origin', origin)
      .send({ email: 'nobody@example.com', password: 'whatever' });

    expect(res.headers['access-control-allow-origin']).toBe(origin);
  });

  it('does not reflect an arbitrary, non-configured origin', async () => {
    const res = await request(app)
      .options('/auth/login')
      .set('Origin', 'http://evil.example.com')
      .set('Access-Control-Request-Method', 'POST');

    expect(res.headers['access-control-allow-origin']).not.toBe('http://evil.example.com');
  });
});
