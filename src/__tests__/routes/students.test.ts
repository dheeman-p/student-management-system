// FILE: backend/src/__tests__/routes/students.test.ts
import request from 'supertest';
import jwt from 'jsonwebtoken';
import app from '../../app';
import Student from '../../models/Student';

jest.mock('../../models/Student');

const MockedStudent = Student as unknown as jest.Mock & {
  find: jest.Mock;
  findById: jest.Mock;
  findByIdAndUpdate: jest.Mock;
  findByIdAndDelete: jest.Mock;
};

const sampleStudent = {
  id: '507f1f77bcf86cd799439011',
  firstName: 'Ada',
  lastName: 'Lovelace',
  email: 'ada@example.com',
  grade: '10th Grade',
  status: 'ACTIVE',
};

function authHeader(): string {
  const token = jwt.sign({ sub: 'user-1' }, process.env.JWT_SECRET as string);
  return `Bearer ${token}`;
}

beforeEach(() => {
  process.env.JWT_SECRET = 'test-secret';
});

describe('GET /students', () => {
  it('rejects requests without a bearer token', async () => {
    const res = await request(app).get('/students');
    expect(res.status).toBe(401);
  });

  it('rejects requests with an invalid token', async () => {
    const res = await request(app).get('/students').set('Authorization', 'Bearer not-a-real-token');
    expect(res.status).toBe(401);
  });

  it('returns the list of students for an authenticated request', async () => {
    MockedStudent.find.mockReturnValue({ sort: jest.fn().mockResolvedValue([sampleStudent]) });

    const res = await request(app).get('/students').set('Authorization', authHeader());

    expect(res.status).toBe(200);
    expect(res.body).toEqual([sampleStudent]);
  });
});

describe('POST /students', () => {
  it('creates a student and returns 201', async () => {
    const saveMock = jest.fn().mockResolvedValue(undefined);
    MockedStudent.mockImplementation(() => ({ ...sampleStudent, save: saveMock }));

    const res = await request(app)
      .post('/students')
      .set('Authorization', authHeader())
      .send({
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@example.com',
        grade: '10th Grade',
        status: 'ACTIVE',
      });

    expect(res.status).toBe(201);
    expect(saveMock).toHaveBeenCalled();
  });

  it('returns 400 when the model rejects the payload', async () => {
    const saveMock = jest.fn().mockRejectedValue(new Error('validation failed'));
    MockedStudent.mockImplementation(() => ({ save: saveMock }));

    const res = await request(app)
      .post('/students')
      .set('Authorization', authHeader())
      .send({ firstName: 'Ada' });

    expect(res.status).toBe(400);
  });

  it('returns 409 when the email is already in use', async () => {
    const saveMock = jest.fn().mockRejectedValue({ code: 11000 });
    MockedStudent.mockImplementation(() => ({ save: saveMock }));

    const res = await request(app)
      .post('/students')
      .set('Authorization', authHeader())
      .send({
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@example.com',
        grade: '10th Grade',
        status: 'ACTIVE',
      });

    expect(res.status).toBe(409);
  });
});

describe('GET /students/:id', () => {
  it('returns 404 when the student does not exist', async () => {
    MockedStudent.findById.mockResolvedValue(null);

    const res = await request(app)
      .get('/students/000000000000000000000000')
      .set('Authorization', authHeader());

    expect(res.status).toBe(404);
  });

  it('returns the student when found', async () => {
    MockedStudent.findById.mockResolvedValue(sampleStudent);

    const res = await request(app)
      .get(`/students/${sampleStudent.id}`)
      .set('Authorization', authHeader());

    expect(res.status).toBe(200);
    expect(res.body).toEqual(sampleStudent);
  });
});

describe('PATCH /students/:id', () => {
  it('updates a student and returns the updated record', async () => {
    const updated = { ...sampleStudent, grade: '11th Grade' };
    MockedStudent.findByIdAndUpdate.mockResolvedValue(updated);

    const res = await request(app)
      .patch(`/students/${sampleStudent.id}`)
      .set('Authorization', authHeader())
      .send({ grade: '11th Grade' });

    expect(res.status).toBe(200);
    expect(res.body.grade).toBe('11th Grade');
  });

  it('returns 404 when updating a non-existent student', async () => {
    MockedStudent.findByIdAndUpdate.mockResolvedValue(null);

    const res = await request(app)
      .patch('/students/000000000000000000000000')
      .set('Authorization', authHeader())
      .send({ grade: '11th Grade' });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /students/:id', () => {
  it('deletes a student and returns 204', async () => {
    MockedStudent.findByIdAndDelete.mockResolvedValue(sampleStudent);

    const res = await request(app)
      .delete(`/students/${sampleStudent.id}`)
      .set('Authorization', authHeader());

    expect(res.status).toBe(204);
  });

  it('returns 404 when deleting a non-existent student', async () => {
    MockedStudent.findByIdAndDelete.mockResolvedValue(null);

    const res = await request(app)
      .delete('/students/000000000000000000000000')
      .set('Authorization', authHeader());

    expect(res.status).toBe(404);
  });
});
