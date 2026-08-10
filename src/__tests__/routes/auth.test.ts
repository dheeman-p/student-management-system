// FILE: backend/src/__tests__/routes/auth.test.ts
import request from 'supertest';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import app from '../../app';
import User from '../../models/User';

jest.mock('../../models/User');
jest.mock('bcryptjs');

const MockedUser = User as unknown as { findOne: jest.Mock; findById: jest.Mock };
const mockedCompare = bcrypt.compare as jest.Mock;

beforeEach(() => {
  process.env.JWT_SECRET = 'test-secret';
});

describe('POST /auth/login', () => {
  it('returns 400 when email or password is missing', async () => {
    const res = await request(app).post('/auth/login').send({ email: 'a@b.com' });
    expect(res.status).toBe(400);
  });

  it('returns 401 for an unknown email', async () => {
    MockedUser.findOne.mockResolvedValue(null);

    const res = await request(app).post('/auth/login').send({ email: 'a@b.com', password: 'secret' });

    expect(res.status).toBe(401);
  });

  it('returns 401 for an incorrect password', async () => {
    MockedUser.findOne.mockResolvedValue({ id: '1', password: 'hashed' });
    mockedCompare.mockResolvedValue(false);

    const res = await request(app).post('/auth/login').send({ email: 'a@b.com', password: 'wrong' });

    expect(res.status).toBe(401);
  });

  it('returns a bearer token for valid credentials', async () => {
    MockedUser.findOne.mockResolvedValue({ id: '1', password: 'hashed' });
    mockedCompare.mockResolvedValue(true);

    const res = await request(app).post('/auth/login').send({ email: 'a@b.com', password: 'secret' });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
    expect(res.body.token.length).toBeGreaterThan(0);
  });
});

describe('GET /auth/me', () => {
  it('rejects requests without a bearer token', async () => {
    const res = await request(app).get('/auth/me');
    expect(res.status).toBe(401);
  });

  it("returns the caller's profile for a valid token", async () => {
    MockedUser.findById.mockResolvedValue({
      id: '1',
      email: 'a@b.com',
      name: 'Ada',
      role: 'STUDENT',
    });
    const token = jwt.sign({ sub: '1' }, 'test-secret');

    const res = await request(app).get('/auth/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ email: 'a@b.com', name: 'Ada', role: 'STUDENT' });
  });

  it('returns 404 when the token subject has no matching user', async () => {
    MockedUser.findById.mockResolvedValue(null);
    const token = jwt.sign({ sub: 'missing' }, 'test-secret');

    const res = await request(app).get('/auth/me').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(404);
  });
});
