import { Schema, model, Document } from 'mongoose';

/**
 * @swagger
 * components:
 *   schemas:
 *     Student:
 *       type: object
 *       required:
 *         - name
 *         - grade
 *       properties:
 *         name:
 *           type: string
 *           description: The student's name
 *         grade:
 *           type: string
 *           description: The student's grade
 *       example:
 *         name: Jane Doe
 *         grade: '10'
 */

interface IStudent extends Document {
  name: string;
  grade: string;
  createdAt: Date;
  updatedAt: Date;
}

const studentSchema = new Schema<IStudent>({
  name: { type: String, required: true },
  grade: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const Student = model<IStudent>('Student', studentSchema);

export default Student;
