jest.mock('../lib/prisma', () => ({
  __esModule: true,
  default: {
    enrollment: { count: jest.fn(), deleteMany: jest.fn() },
  },
}));

import prisma from '../lib/prisma';
import { countEnrollmentsForScheduleEntry, deleteEnrollmentsForScheduleEntry } from '../services/enrollmentService';

const mockedPrisma = prisma as unknown as {
  enrollment: { count: jest.Mock; deleteMany: jest.Mock };
};

describe('enrollmentService', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('countEnrollmentsForScheduleEntry', () => {
    it('returns the number of enrollments linked to the schedule entry', async () => {
      mockedPrisma.enrollment.count.mockResolvedValue(3);

      const count = await countEnrollmentsForScheduleEntry('entry-1');

      expect(count).toBe(3);
      expect(mockedPrisma.enrollment.count).toHaveBeenCalledWith({ where: { scheduleEntryId: 'entry-1' } });
    });

    it('returns 0 when no students are enrolled', async () => {
      mockedPrisma.enrollment.count.mockResolvedValue(0);

      const count = await countEnrollmentsForScheduleEntry('entry-2');

      expect(count).toBe(0);
    });
  });

  describe('deleteEnrollmentsForScheduleEntry', () => {
    it('deletes all enrollments linked to the schedule entry and returns the count removed', async () => {
      mockedPrisma.enrollment.deleteMany.mockResolvedValue({ count: 5 });

      const removed = await deleteEnrollmentsForScheduleEntry('entry-1');

      expect(removed).toBe(5);
      expect(mockedPrisma.enrollment.deleteMany).toHaveBeenCalledWith({ where: { scheduleEntryId: 'entry-1' } });
    });
  });
});
