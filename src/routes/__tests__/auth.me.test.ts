import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app';
import User from '../../models/User';
import { config } from '../../config';
import { TOKEN_TTL } from '../../utils/jwt';

jest.mock('../../models/User');

const mockedFindById = User.findById as unknown as jest.Mock;

describe('GET /auth/me', () => {
  const userId = '64b8f0c2f1a2b3c4d5e6f7a8';

  const validToken = jwt.sign({ id: userId, role: 'STUDENT' }, config.jwtSecret, {
    expiresIn: TOKEN_TTL,
  });

  it('returns the authenticated user\'s own profile for a valid token', async () => {
    mockedFindById.mockResolvedValue({
      _id: userId,
      name: 'Jane Doe',
      email: 'jane@example.com',
      role: 'STUDENT',
      active: true,
      profile_picture: '',
    });

    const res = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${validToken}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(userId);
    expect(res.body.email).toBe('jane@example.com');
    expect(res.body.role).toBe('STUDENT');
    expect(mockedFindById).toHaveBeenCalledWith(userId);
  });

  it('returns 401 when no Authorization header is provided', async () => {
    const res = await request(app).get('/auth/me');

    expect(res.status).toBe(401);
    expect(mockedFindById).not.toHaveBeenCalled();
  });

  it('returns 401 when the Authorization header does not contain a valid token', async () => {
    const res = await request(app)
      .get('/auth/me')
      .set('Authorization', 'Bearer not-a-real-token');

    expect(res.status).toBe(401);
    expect(mockedFindById).not.toHaveBeenCalled();
  });

  it('returns 401 when the token has expired', async () => {
    const expiredToken = jwt.sign({ id: userId, role: 'STUDENT' }, config.jwtSecret, {
      expiresIn: -10,
    });

    const res = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(res.status).toBe(401);
    expect(mockedFindById).not.toHaveBeenCalled();
  });
});
