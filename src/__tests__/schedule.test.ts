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
    user: { findFirst: jest.fn(), findMany: jest.fn(), create: jest.fn(), findUnique: jest.fn() },
    scheduleEntry: { findMany: jest.fn(), create: jest.fn() },
  },
}));

import app from '../app';
import prisma from '../lib/prisma';
import { verifyToken } from '../services/authService';

const mockedPrisma = prisma as unknown as {
  user: { findUnique: jest.Mock };
  scheduleEntry: { findMany: jest.Mock; create: jest.Mock };
};
const mockedVerify = verifyToken as jest.Mock;

function withAuthHeader() {
  mockedVerify.mockReturnValue({ sub: 'auth-1', email: 'admin@example.com' });
  return { Authorization: 'Bearer good' };
}

describe('GET /schedule', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/schedule');
    expect(res.status).toBe(401);
  });

  it('returns entries ordered by day/period', async () => {
    mockedPrisma.scheduleEntry.findMany.mockResolvedValue([
      { id: '1', day: 'MON', period: 1, subject: 'Math' },
    ]);
    const res = await request(app).get('/schedule').set(withAuthHeader());
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(mockedPrisma.scheduleEntry.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ orderBy: [{ day: 'asc' }, { period: 'asc' }] }),
    );
  });

  it('filters by subject (case-insensitive)', async () => {
    mockedPrisma.scheduleEntry.findMany.mockResolvedValue([]);
    const res = await request(app).get('/schedule?subject=math').set(withAuthHeader());
    expect(res.status).toBe(200);
    expect(mockedPrisma.scheduleEntry.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { subject: { contains: 'math', mode: 'insensitive' } },
      }),
    );
  });
});

describe('POST /schedule', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 401 without a token', async () => {
    const res = await request(app).post('/schedule').send({});
    expect(res.status).toBe(401);
  });

  it('returns 400 with field errors for an invalid payload', async () => {
    const res = await request(app)
      .post('/schedule')
      .set(withAuthHeader())
      .send({ day: 'FUNDAY', period: 99, teacherId: '', room: '', subject: '' });

    expect(res.status).toBe(400);
    expect(res.body.errors).toEqual(
      expect.objectContaining({
        day: expect.any(String),
        period: expect.any(String),
        teacherId: expect.any(String),
        room: expect.any(String),
        subject: expect.any(String),
      }),
    );
  });

  it('returns 400 when the teacherId does not reference an existing user', async () => {
    mockedPrisma.user.findUnique.mockResolvedValue(null);
    const res = await request(app)
      .post('/schedule')
      .set(withAuthHeader())
      .send({ day: 'MON', period: 1, teacherId: 'missing', room: 'R1', subject: 'Math' });

    expect(res.status).toBe(400);
    expect(res.body.errors.teacherId).toBeDefined();
  });

  it('returns 400 when the teacherId references a non-teacher user', async () => {
    mockedPrisma.user.findUnique.mockResolvedValue({ id: 's1', role: 'STUDENT' });
    const res = await request(app)
      .post('/schedule')
      .set(withAuthHeader())
      .send({ day: 'MON', period: 1, teacherId: 's1', room: 'R1', subject: 'Math' });

    expect(res.status).toBe(400);
    expect(res.body.errors.teacherId).toBeDefined();
  });

  it('creates a schedule entry for a valid payload', async () => {
    mockedPrisma.user.findUnique.mockResolvedValue({ id: 't1', role: 'TEACHER' });
    mockedPrisma.scheduleEntry.create.mockResolvedValue({
      id: 'e1',
      day: 'MON',
      period: 1,
      teacherId: 't1',
      room: 'R1',
      subject: 'Math',
    });

    const res = await request(app)
      .post('/schedule')
      .set(withAuthHeader())
      .send({ day: 'MON', period: 1, teacherId: 't1', room: 'R1', subject: 'Math' });

    expect(res.status).toBe(201);
    expect(res.body.id).toBe('e1');
  });
});
