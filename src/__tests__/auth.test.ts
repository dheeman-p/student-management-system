import request from 'supertest';

// Mock the external auth service module.
jest.mock('../services/authService', () => ({
  loginToExternalAuth: jest.fn(),
  verifyToken: jest.fn(),
}));

// Mock the Prisma client singleton.
jest.mock('../lib/prisma', () => ({
  __esModule: true,
  default: {
    user: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn() },
  },
}));

import app from '../app';
import prisma from '../lib/prisma';
import { loginToExternalAuth, verifyToken } from '../services/authService';

const mockedPrisma = prisma as unknown as {
  user: { findFirst: jest.Mock };
};
const mockedLogin = loginToExternalAuth as jest.Mock;
const mockedVerify = verifyToken as jest.Mock;

describe('POST /auth/login', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 400 when credentials are missing', async () => {
    const res = await request(app).post('/auth/login').send({});
    expect(res.status).toBe(400);
  });

  it('returns a token from the external auth provider', async () => {
    mockedLogin.mockResolvedValue({ token: 'jwt-123' });
    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'a@b.com', password: 'pw' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBe('jwt-123');
  });
});

describe('GET /auth/me', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/auth/me');
    expect(res.status).toBe(401);
  });

  it('returns 404 when authenticated but no profile exists', async () => {
    mockedVerify.mockReturnValue({ sub: 'auth-1', email: 'a@b.com' });
    mockedPrisma.user.findFirst.mockResolvedValue(null);
    const res = await request(app).get('/auth/me').set('Authorization', 'Bearer good');
    expect(res.status).toBe(404);
    expect(res.body.message).toBe('No profile found, contact admin');
  });

  it('returns the profile when one exists', async () => {
    mockedVerify.mockReturnValue({ sub: 'auth-1', email: 'a@b.com' });
    mockedPrisma.user.findFirst.mockResolvedValue({
      id: 'u1',
      authId: 'auth-1',
      email: 'a@b.com',
      name: 'Ann',
      role: 'ADMIN',
    });
    const res = await request(app).get('/auth/me').set('Authorization', 'Bearer good');
    expect(res.status).toBe(200);
    expect(res.body.role).toBe('ADMIN');
  });
});
