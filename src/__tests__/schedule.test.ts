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
    scheduleEntry: {
      findMany: jest.fn(),
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
    enrollment: { count: jest.fn(), deleteMany: jest.fn() },
  },
}));

import app from '../app';
import prisma from '../lib/prisma';
import { verifyToken } from '../services/authService';

const mockedPrisma = prisma as unknown as {
  user: { findUnique: jest.Mock };
  scheduleEntry: { findMany: jest.Mock; create: jest.Mock; findUnique: jest.Mock; update: jest.Mock; delete: jest.Mock };
  enrollment: { count: jest.Mock; deleteMany: jest.Mock };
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

describe('GET /schedule/:id/affected-count', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 401 without a token', async () => {
    const res = await request(app).get('/schedule/e1/affected-count');
    expect(res.status).toBe(401);
  });

  it('returns 404 when the schedule entry does not exist', async () => {
    mockedPrisma.scheduleEntry.findUnique.mockResolvedValue(null);
    const res = await request(app).get('/schedule/missing/affected-count').set(withAuthHeader());
    expect(res.status).toBe(404);
  });

  it('returns the count of enrolled students for an existing entry', async () => {
    mockedPrisma.scheduleEntry.findUnique.mockResolvedValue({ id: 'e1' });
    mockedPrisma.enrollment.count.mockResolvedValue(4);

    const res = await request(app).get('/schedule/e1/affected-count').set(withAuthHeader());

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ scheduleEntryId: 'e1', affectedCount: 4 });
    expect(mockedPrisma.enrollment.count).toHaveBeenCalledWith({ where: { scheduleEntryId: 'e1' } });
  });

  it('returns 0 when no students are enrolled', async () => {
    mockedPrisma.scheduleEntry.findUnique.mockResolvedValue({ id: 'e1' });
    mockedPrisma.enrollment.count.mockResolvedValue(0);

    const res = await request(app).get('/schedule/e1/affected-count').set(withAuthHeader());

    expect(res.status).toBe(200);
    expect(res.body.affectedCount).toBe(0);
  });
});

describe('PUT /schedule/:id', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 401 without a token', async () => {
    const res = await request(app).put('/schedule/e1').send({});
    expect(res.status).toBe(401);
  });

  it('returns 400 with field errors for an invalid payload', async () => {
    const res = await request(app)
      .put('/schedule/e1')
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

  it('returns 404 when the schedule entry does not exist', async () => {
    mockedPrisma.scheduleEntry.findUnique.mockResolvedValue(null);

    const res = await request(app)
      .put('/schedule/missing')
      .set(withAuthHeader())
      .send({ day: 'MON', period: 1, teacherId: 't1', room: 'R1', subject: 'Math' });

    expect(res.status).toBe(404);
  });

  it('returns 400 when the teacherId does not reference an existing user', async () => {
    mockedPrisma.scheduleEntry.findUnique.mockResolvedValue({ id: 'e1' });
    mockedPrisma.user.findUnique.mockResolvedValue(null);

    const res = await request(app)
      .put('/schedule/e1')
      .set(withAuthHeader())
      .send({ day: 'MON', period: 1, teacherId: 'missing', room: 'R1', subject: 'Math' });

    expect(res.status).toBe(400);
    expect(res.body.errors.teacherId).toBeDefined();
  });

  it('returns 400 when the teacherId references a non-teacher user', async () => {
    mockedPrisma.scheduleEntry.findUnique.mockResolvedValue({ id: 'e1' });
    mockedPrisma.user.findUnique.mockResolvedValue({ id: 's1', role: 'STUDENT' });

    const res = await request(app)
      .put('/schedule/e1')
      .set(withAuthHeader())
      .send({ day: 'MON', period: 1, teacherId: 's1', room: 'R1', subject: 'Math' });

    expect(res.status).toBe(400);
    expect(res.body.errors.teacherId).toBeDefined();
  });

  it('updates a schedule entry for a valid payload, regardless of affected-count (proceed-anyway)', async () => {
    mockedPrisma.scheduleEntry.findUnique.mockResolvedValue({ id: 'e1' });
    mockedPrisma.user.findUnique.mockResolvedValue({ id: 't1', role: 'TEACHER' });
    mockedPrisma.scheduleEntry.update.mockResolvedValue({
      id: 'e1',
      day: 'TUE',
      period: 2,
      teacherId: 't1',
      room: 'R2',
      subject: 'Science',
    });

    const res = await request(app)
      .put('/schedule/e1')
      .set(withAuthHeader())
      .send({ day: 'TUE', period: 2, teacherId: 't1', room: 'R2', subject: 'Science' });

    expect(res.status).toBe(200);
    expect(res.body.subject).toBe('Science');
    expect(mockedPrisma.scheduleEntry.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 'e1' } }),
    );
  });
});

describe('DELETE /schedule/:id', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns 401 without a token', async () => {
    const res = await request(app).delete('/schedule/e1');
    expect(res.status).toBe(401);
  });

  it('returns 404 when the schedule entry does not exist', async () => {
    mockedPrisma.scheduleEntry.findUnique.mockResolvedValue(null);
    const res = await request(app).delete('/schedule/missing').set(withAuthHeader());
    expect(res.status).toBe(404);
  });

  it('cascade-deletes linked enrollments before deleting the schedule entry', async () => {
    mockedPrisma.scheduleEntry.findUnique.mockResolvedValue({ id: 'e1' });
    mockedPrisma.enrollment.deleteMany.mockResolvedValue({ count: 7 });
    mockedPrisma.scheduleEntry.delete.mockResolvedValue({ id: 'e1' });

    const res = await request(app).delete('/schedule/e1').set(withAuthHeader());

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ message: 'Schedule entry deleted', cascadedEnrollments: 7 });
    expect(mockedPrisma.enrollment.deleteMany).toHaveBeenCalledWith({ where: { scheduleEntryId: 'e1' } });
    expect(mockedPrisma.scheduleEntry.delete).toHaveBeenCalledWith({ where: { id: 'e1' } });
  });

  it('deletes a schedule entry with no enrollments (cascadedEnrollments: 0)', async () => {
    mockedPrisma.scheduleEntry.findUnique.mockResolvedValue({ id: 'e2' });
    mockedPrisma.enrollment.deleteMany.mockResolvedValue({ count: 0 });
    mockedPrisma.scheduleEntry.delete.mockResolvedValue({ id: 'e2' });

    const res = await request(app).delete('/schedule/e2').set(withAuthHeader());

    expect(res.status).toBe(200);
    expect(res.body.cascadedEnrollments).toBe(0);
  });
});
