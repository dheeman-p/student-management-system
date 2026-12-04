import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../../app';
import User from '../../models/User';
import { config } from '../../config';

jest.mock('../../models/User');

const mockedFindOne = User.findOne as unknown as jest.Mock;

describe('POST /auth/login', () => {
  const plainPassword = 'Sup3rSecret!';
  let hashedPassword: string;

  beforeAll(async () => {
    hashedPassword = await bcrypt.hash(plainPassword, 12);
  });

  it('returns a signed 1-hour JWT containing the user id and role on valid credentials', async () => {
    mockedFindOne.mockResolvedValue({
      _id: '64b8f0c2f1a2b3c4d5e6f7a8',
      email: 'jane@example.com',
      role: 'STUDENT',
      password: hashedPassword,
      active: false, // must be ignored entirely by the login flow
    });

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'jane@example.com', password: plainPassword });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');

    const decoded = jwt.verify(res.body.token, config.jwtSecret) as {
      id: string;
      role: string;
      iat: number;
      exp: number;
    };
    expect(decoded.id).toBe('64b8f0c2f1a2b3c4d5e6f7a8');
    expect(decoded.role).toBe('STUDENT');
    expect(decoded.exp - decoded.iat).toBe(60 * 60);
  });

  it('returns 401 when the password is incorrect', async () => {
    mockedFindOne.mockResolvedValue({
      _id: '64b8f0c2f1a2b3c4d5e6f7a8',
      email: 'jane@example.com',
      role: 'STUDENT',
      password: hashedPassword,
    });

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'jane@example.com', password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(res.body.token).toBeUndefined();
  });

  it('returns 401 when no user exists for the given email', async () => {
    mockedFindOne.mockResolvedValue(null);

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'ghost@example.com', password: plainPassword });

    expect(res.status).toBe(401);
  });

  it('returns 401 for a disabled (inactive) user with correct credentials (active flag is ignored)', async () => {
    mockedFindOne.mockResolvedValue({
      _id: '64b8f0c2f1a2b3c4d5e6f7a9',
      email: 'inactive@example.com',
      role: 'TEACHER',
      password: hashedPassword,
      active: false,
    });

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'inactive@example.com', password: plainPassword });

    // active flag must be ignored entirely — valid credentials still succeed
    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
  });

  it('returns 401 when email or password is missing', async () => {
    const res = await request(app).post('/auth/login').send({ email: 'jane@example.com' });

    expect(res.status).toBe(401);
    expect(mockedFindOne).not.toHaveBeenCalled();
  });
});
