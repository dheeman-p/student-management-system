// FILE: backend/src/routes/studentRoutes.ts
import { Router } from 'express';
import {
  listStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
} from '../controllers/studentController';
import { protect } from '../middleware/auth';

/**
 * @swagger
 * tags:
 *   - name: Students
 *     description: Student CRUD, backing the frontend's useStudentStore
 */
const router = Router();

router.use(protect);

/**
 * @swagger
 * /students:
 *   get:
 *     summary: List all students
 *     tags: [Students]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Array of students
 *   post:
 *     summary: Create a student
 *     tags: [Students]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Student'
 *     responses:
 *       201:
 *         description: The created student
 *       409:
 *         description: Email already in use
 */
router.get('/', listStudents);
router.post('/', createStudent);

/**
 * @swagger
 * /students/{id}:
 *   get:
 *     summary: Get a student by id
 *     tags: [Students]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: The student }
 *       404: { description: Student not found }
 *   patch:
 *     summary: Update a student
 *     tags: [Students]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: The updated student }
 *       404: { description: Student not found }
 *   delete:
 *     summary: Delete a student
 *     tags: [Students]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       204: { description: Deleted }
 *       404: { description: Student not found }
 */
router.get('/:id', getStudent);
router.patch('/:id', updateStudent);
router.delete('/:id', deleteStudent);

export default router;
