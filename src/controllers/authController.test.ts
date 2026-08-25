import request from 'supertest';
import app from '../app';
import User from '../models/User';

jest.mock('../models/User', () => ({
  __esModule: true,
  default: {
    findOne: jest.fn(),
  },
}));

const findOneMock = User.findOne as unknown as jest.Mock;

const mockUser = () => ({
  email: 'john.doe@example.com',
  resetToken: undefined as string | undefined,
  resetTokenExpiry: undefined as Date | undefined,
  save: jest.fn().mockResolvedValue(undefined),
});

describe('forgotPassword', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns a reset token and stores it with a 15-minute expiry for a valid email', async () => {
    const user = mockUser();
    findOneMock.mockResolvedValue(user);

    const res = await request(app)
      .post('/auth/forgot-password')
      .send({ email: user.email })
      .expect(200);

    expect(findOneMock).toHaveBeenCalledWith({ email: user.email });
    expect(typeof res.body.token).toBe('string');
    expect(res.body.token.length).toBeGreaterThan(0);

    // Token must be persisted on the document
    expect(user.resetToken).toBe(res.body.token);

    // Expiry must be ~15 minutes from now
    expect(user.resetTokenExpiry).toBeInstanceOf(Date);
    const now = Date.now();
    const expiry = (user.resetTokenExpiry as Date).getTime();
    expect(expiry).toBeGreaterThan(now + 14 * 60 * 1000);
    expect(expiry).toBeLessThan(now + 16 * 60 * 1000);

    expect(user.save).toHaveBeenCalled();
  });

  it('returns 400 when no email is provided', async () => {
    const res = await request(app).post('/auth/forgot-password').send({}).expect(400);
    expect(res.body.message).toBeDefined();
  });

  it('returns 404 when no user has the given email', async () => {
    findOneMock.mockResolvedValue(null);
    const res = await request(app)
      .post('/auth/forgot-password')
      .send({ email: 'nobody@example.com' })
      .expect(404);
    expect(res.body.message).toBeDefined();
  });
});
