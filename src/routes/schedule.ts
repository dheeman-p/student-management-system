import { Router } from 'express';
import {
  listScheduleEntries,
  createScheduleEntry,
  getAffectedCount,
  updateScheduleEntry,
  deleteScheduleEntry,
} from '../controllers/scheduleController';
import { requireAuth } from '../middleware/auth';

/**
 * @swagger
 * tags:
 *   - name: Schedule
 *     description: Weekly timetable entries (day/period/teacher/room/subject)
 */
const router = Router();

/**
 * @swagger
 * /schedule:
 *   get:
 *     summary: List schedule entries, optionally filtered by subject
 *     tags: [Schedule]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: subject
 *         schema: { type: string }
 *         required: false
 *         description: Case-insensitive partial match on subject
 *     responses:
 *       200: { description: Array of schedule entries }
 *       401: { description: Missing or invalid token }
 */
router.get('/', requireAuth, listScheduleEntries);

/**
 * @swagger
 * /schedule:
 *   post:
 *     summary: Create a schedule entry
 *     tags: [Schedule]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [day, period, teacherId, room, subject]
 *             properties:
 *               day: { type: string, enum: [MON, TUE, WED, THU, FRI] }
 *               period: { type: integer, minimum: 1, maximum: 8 }
 *               teacherId: { type: string }
 *               room: { type: string }
 *               subject: { type: string }
 *     responses:
 *       201: { description: The created schedule entry }
 *       400: { description: Validation failed }
 *       401: { description: Missing or invalid token }
 */
router.post('/', requireAuth, createScheduleEntry);

/**
 * @swagger
 * /schedule/{id}/affected-count:
 *   get:
 *     summary: Count students enrolled in a schedule entry (pre-edit/delete warning)
 *     description: >
 *       Called by the Admin UI before saving an edit or performing a delete
 *       so it can warn about how many enrolled students would be affected,
 *       using a proceed-anyway confirmation pattern. Read-only; never mutates data.
 *     tags: [Schedule]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema: { type: string }
 *         required: true
 *     responses:
 *       200: { description: Affected student count }
 *       401: { description: Missing or invalid token }
 *       404: { description: Schedule entry not found }
 */
router.get('/:id/affected-count', requireAuth, getAffectedCount);

/**
 * @swagger
 * /schedule/{id}:
 *   put:
 *     summary: Update a schedule entry
 *     tags: [Schedule]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema: { type: string }
 *         required: true
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [day, period, teacherId, room, subject]
 *             properties:
 *               day: { type: string, enum: [MON, TUE, WED, THU, FRI] }
 *               period: { type: integer, minimum: 1, maximum: 8 }
 *               teacherId: { type: string }
 *               room: { type: string }
 *               subject: { type: string }
 *     responses:
 *       200: { description: The updated schedule entry }
 *       400: { description: Validation failed }
 *       401: { description: Missing or invalid token }
 *       404: { description: Schedule entry not found }
 */
router.put('/:id', requireAuth, updateScheduleEntry);

/**
 * @swagger
 * /schedule/{id}:
 *   delete:
 *     summary: Delete a schedule entry (cascades linked enrollments)
 *     description: >
 *       Deletes the schedule entry and cascade-deletes any Enrollment
 *       records linked to it to preserve referential integrity. Admin UI
 *       should call GET /schedule/{id}/affected-count first to warn about
 *       affected students before calling this endpoint.
 *     tags: [Schedule]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema: { type: string }
 *         required: true
 *     responses:
 *       200: { description: Deleted, including count of cascaded enrollments }
 *       401: { description: Missing or invalid token }
 *       404: { description: Schedule entry not found }
 */
router.delete('/:id', requireAuth, deleteScheduleEntry);

export default router;
