// FILE: backend/src/models/Student.ts
import { Schema, model, Document, Types } from 'mongoose';

/**
 * @swagger
 * components:
 *   schemas:
 *     Student:
 *       type: object
 *       required:
 *         - firstName
 *         - lastName
 *         - email
 *         - grade
 *       properties:
 *         firstName:
 *           type: string
 *         lastName:
 *           type: string
 *         email:
 *           type: string
 *         grade:
 *           type: string
 *           description: Grade/class label, e.g. "10th Grade"
 *         status:
 *           type: string
 *           enum: [ACTIVE, INACTIVE, GRADUATED]
 *         userId:
 *           type: string
 *           description: Foreign key to the enrolling user/account, if linked
 *       example:
 *         firstName: Ada
 *         lastName: Lovelace
 *         email: ada.lovelace@example.com
 *         grade: 10th Grade
 *         status: ACTIVE
 */

/** Enrollment lifecycle status for a student record. Mirrors frontend/src/types/student.ts. */
export type StudentStatus = 'ACTIVE' | 'INACTIVE' | 'GRADUATED';

export interface IStudent extends Document {
  firstName: string;
  lastName: string;
  email: string;
  grade: string;
  status: StudentStatus;
  userId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const studentSchema = new Schema<IStudent>(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      validate: {
        validator(value: string) {
          return /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(value);
        },
        message: 'please enter a valid email',
      },
    },
    grade: { type: String, required: true },
    status: {
      type: String,
      required: true,
      enum: ['ACTIVE', 'INACTIVE', 'GRADUATED'],
      default: 'ACTIVE',
    },
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        if (ret.userId) ret.userId = ret.userId.toString();
        return ret;
      },
    },
  },
);

const Student = model<IStudent>('Student', studentSchema);

export default Student;
