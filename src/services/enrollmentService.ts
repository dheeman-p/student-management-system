import prisma from '../lib/prisma';

/**
 * Enrollment domain service.
 *
 * Encapsulates all reads/writes against the `Enrollment` table on behalf of
 * the schedule entry edit/delete flows (see scheduleController.ts). Keeping
 * this logic in its own service — rather than inline in the controller —
 * means the "affected count" check and the cascade-delete behaviour stay
 * consistent no matter which caller triggers them.
 */

/**
 * Counts how many students are currently enrolled in the given schedule
 * entry. The Admin UI calls this before saving an edit or performing a
 * delete so it can warn ("N students are enrolled — proceed anyway?")
 * before the destructive/impactful action is confirmed.
 */
export async function countEnrollmentsForScheduleEntry(scheduleEntryId: string): Promise<number> {
  return prisma.enrollment.count({ where: { scheduleEntryId } });
}

/**
 * Cascade-deletes all Enrollment records linked to a schedule entry.
 *
 * This is called explicitly by the schedule entry delete flow *before* the
 * ScheduleEntry row itself is removed, so referential integrity is
 * preserved even on databases/tooling paths that don't enforce the
 * `onDelete: Cascade` constraint declared in schema.prisma (e.g. certain
 * test doubles or manual data fixes). Returns the number of enrollment
 * records that were removed.
 */
export async function deleteEnrollmentsForScheduleEntry(scheduleEntryId: string): Promise<number> {
  const result = await prisma.enrollment.deleteMany({ where: { scheduleEntryId } });
  return result.count;
}
