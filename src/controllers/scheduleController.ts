import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { isValidPeriod, isValidWeekday } from '../shared/periods';
import { countEnrollmentsForScheduleEntry, deleteEnrollmentsForScheduleEntry } from '../services/enrollmentService';

interface CreateScheduleEntryBody {
  day?: unknown;
  period?: unknown;
  teacherId?: unknown;
  room?: unknown;
  subject?: unknown;
}

function validateCreatePayload(body: CreateScheduleEntryBody): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!isValidWeekday(body.day)) {
    errors.day = 'day must be one of MON, TUE, WED, THU, FRI';
  }

  const periodValue = typeof body.period === 'string' ? Number(body.period) : body.period;
  if (!isValidPeriod(periodValue)) {
    errors.period = 'period must be an integer between 1 and 8';
  }

  if (typeof body.teacherId !== 'string' || !body.teacherId.trim()) {
    errors.teacherId = 'teacherId is required';
  }

  if (typeof body.room !== 'string' || !body.room.trim()) {
    errors.room = 'room is required';
  }

  if (typeof body.subject !== 'string' || !body.subject.trim()) {
    errors.subject = 'subject is required';
  }

  return errors;
}

/**
 * GET /schedule
 * Lists schedule entries, optionally filtered by subject (case-insensitive,
 * partial match).
 */
export const listScheduleEntries = async (req: Request, res: Response): Promise<void> => {
  const { subject } = req.query;

  try {
    const entries = await prisma.scheduleEntry.findMany({
      where:
        typeof subject === 'string' && subject.trim()
          ? { subject: { contains: subject.trim(), mode: 'insensitive' } }
          : undefined,
      include: { teacher: { select: { id: true, name: true, email: true } } },
      orderBy: [{ day: 'asc' }, { period: 'asc' }],
    });
    res.status(200).json(entries);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching schedule entries', error: (error as Error).message });
  }
};

/**
 * POST /schedule
 * Creates a schedule entry. Validates day/period against the shared period
 * configuration and that teacherId references an existing TEACHER user.
 * Does not perform conflict/double-booking detection.
 */
export const createScheduleEntry = async (req: Request, res: Response): Promise<void> => {
  const body: CreateScheduleEntryBody = req.body ?? {};
  const errors = validateCreatePayload(body);

  if (Object.keys(errors).length > 0) {
    res.status(400).json({ message: 'Validation failed', errors });
    return;
  }

  const teacherId = body.teacherId as string;

  try {
    const teacher = await prisma.user.findUnique({ where: { id: teacherId } });
    if (!teacher) {
      res.status(400).json({
        message: 'Validation failed',
        errors: { teacherId: 'No user found with this id' },
      });
      return;
    }
    if (teacher.role !== 'TEACHER') {
      res.status(400).json({
        message: 'Validation failed',
        errors: { teacherId: 'User is not a teacher' },
      });
      return;
    }

    const entry = await prisma.scheduleEntry.create({
      data: {
        day: body.day as 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI',
        period: Number(body.period),
        teacherId,
        room: (body.room as string).trim(),
        subject: (body.subject as string).trim(),
      },
      include: { teacher: { select: { id: true, name: true, email: true } } },
    });
    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ message: 'Error creating schedule entry', error: (error as Error).message });
  }
};

/**
 * GET /schedule/:id/affected-count
 * Returns how many students are currently enrolled in this schedule entry.
 * The Admin UI calls this *before* submitting an edit or a delete so it can
 * warn the Admin ("N students are enrolled — proceed anyway?") ahead of a
 * potentially disruptive change. This endpoint itself never mutates data.
 */
export const getAffectedCount = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  try {
    const entry = await prisma.scheduleEntry.findUnique({ where: { id } });
    if (!entry) {
      res.status(404).json({ message: 'Schedule entry not found' });
      return;
    }

    const affectedCount = await countEnrollmentsForScheduleEntry(id);
    res.status(200).json({ scheduleEntryId: id, affectedCount });
  } catch (error) {
    res.status(500).json({ message: 'Error counting affected enrollments', error: (error as Error).message });
  }
};

/**
 * PUT /schedule/:id
 * Updates a schedule entry. Uses the same validation as create (day/period
 * against the shared period configuration, teacherId references an
 * existing TEACHER user). The FE is expected to have already surfaced the
 * affected-student count via GET /schedule/:id/affected-count and let the
 * Admin decide to proceed — this endpoint performs the save unconditionally
 * once the payload itself is valid.
 */
export const updateScheduleEntry = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;
  const body: CreateScheduleEntryBody = req.body ?? {};
  const errors = validateCreatePayload(body);

  if (Object.keys(errors).length > 0) {
    res.status(400).json({ message: 'Validation failed', errors });
    return;
  }

  const teacherId = body.teacherId as string;

  try {
    const existing = await prisma.scheduleEntry.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Schedule entry not found' });
      return;
    }

    const teacher = await prisma.user.findUnique({ where: { id: teacherId } });
    if (!teacher) {
      res.status(400).json({
        message: 'Validation failed',
        errors: { teacherId: 'No user found with this id' },
      });
      return;
    }
    if (teacher.role !== 'TEACHER') {
      res.status(400).json({
        message: 'Validation failed',
        errors: { teacherId: 'User is not a teacher' },
      });
      return;
    }

    const entry = await prisma.scheduleEntry.update({
      where: { id },
      data: {
        day: body.day as 'MON' | 'TUE' | 'WED' | 'THU' | 'FRI',
        period: Number(body.period),
        teacherId,
        room: (body.room as string).trim(),
        subject: (body.subject as string).trim(),
      },
      include: { teacher: { select: { id: true, name: true, email: true } } },
    });
    res.status(200).json(entry);
  } catch (error) {
    res.status(500).json({ message: 'Error updating schedule entry', error: (error as Error).message });
  }
};

/**
 * DELETE /schedule/:id
 * Deletes a schedule entry. Cascade-deletes any linked Enrollment records
 * first (in addition to the DB-level `onDelete: Cascade` constraint) so
 * referential integrity is preserved, then removes the schedule entry
 * itself. As with update, the FE is expected to have already surfaced the
 * affected-student count and obtained Admin confirmation before calling
 * this endpoint.
 */
export const deleteScheduleEntry = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params;

  try {
    const existing = await prisma.scheduleEntry.findUnique({ where: { id } });
    if (!existing) {
      res.status(404).json({ message: 'Schedule entry not found' });
      return;
    }

    const cascadedEnrollments = await deleteEnrollmentsForScheduleEntry(id);
    await prisma.scheduleEntry.delete({ where: { id } });

    res.status(200).json({ message: 'Schedule entry deleted', cascadedEnrollments });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting schedule entry', error: (error as Error).message });
  }
};
