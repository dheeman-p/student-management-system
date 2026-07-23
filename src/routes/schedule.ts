import { Router } from 'express';
import { listScheduleEntries, createScheduleEntry } from '../controllers/scheduleController';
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

export default router;
