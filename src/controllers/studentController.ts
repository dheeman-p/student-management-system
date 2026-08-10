// FILE: backend/src/controllers/studentController.ts
import { Request, Response } from 'express';
import Student from '../models/Student';

interface MongoDuplicateKeyError {
  code?: number;
}

function isDuplicateKeyError(error: unknown): boolean {
  return Boolean(error && typeof error === 'object' && (error as MongoDuplicateKeyError).code === 11000);
}

/** GET /students — list all students, most recently created first. */
export const listStudents = async (_req: Request, res: Response): Promise<void> => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students', error });
  }
};

/** GET /students/:id — fetch a single student by id. */
export const getStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }
    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching student', error });
  }
};

/** POST /students — create a student record. */
export const createStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const { firstName, lastName, email, grade, status, userId } = req.body;
    const student = new Student({ firstName, lastName, email, grade, status, userId });
    await student.save();
    res.status(201).json(student);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      res.status(409).json({ message: 'A student with this email already exists' });
      return;
    }
    res.status(400).json({ message: 'Error creating student', error });
  }
};

/** PATCH /students/:id — partially update a student record. */
export const updateStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!student) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }
    res.status(200).json(student);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      res.status(409).json({ message: 'A student with this email already exists' });
      return;
    }
    res.status(400).json({ message: 'Error updating student', error });
  }
};

/** DELETE /students/:id — remove a student record. */
export const deleteStudent = async (req: Request, res: Response): Promise<void> => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      res.status(404).json({ message: 'Student not found' });
      return;
    }
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Error deleting student', error });
  }
};
