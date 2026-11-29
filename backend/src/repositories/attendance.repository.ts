
import { prisma } from '../config/database';
import type {
  Prisma,
  AttendanceStatus,
} from '@prisma/client';

const attendanceInclude = {
  student: {
    select: {
      id: true,
      studentNumber: true,
      firstName: true,
      lastName: true,
    },
  },
  class: {
    select: {
      id: true,
      name: true,
      level: true,
    },
  },
  markedBy: {
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
    },
  },
} satisfies Prisma.AttendanceInclude;

export type Attendance = Prisma.AttendanceGetPayload<{
  include: typeof attendanceInclude;
}>;

export class AttendanceRepository {
  private getDayRange(date: Date) {
    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    return { start, end };
  }

  async findById(id: number): Promise<Attendance | null> {
    return prisma.attendance.findUnique({
      where: { id },
      include: attendanceInclude,
    });
  }

  async findByStudentAndDate(
    studentId: number,
    date: Date
  ): Promise<Attendance | null> {
    const { start, end } = this.getDayRange(date);

    return prisma.attendance.findFirst({
      where: {
        studentId,
        date: {
          gte: start,
          lte: end,
        },
      },
      include: attendanceInclude,
    });
  }

  async findByClassAndDate(
    classId: number,
    date: Date
  ): Promise<Attendance[]> {
    const { start, end } = this.getDayRange(date);

    return prisma.attendance.findMany({
      where: {
        classId,
        date: {
          gte: start,
          lte: end,
        },
      },
      include: attendanceInclude,
      orderBy: {
        student: {
          firstName: 'asc',
        },
      },
    });
  }

  async findByStudent(
    studentId: number,
    filters?: {
      startDate?: Date;
      endDate?: Date;
    }
  ): Promise<Attendance[]> {
    const where: Prisma.AttendanceWhereInput = {
      studentId,
    };

    if (filters?.startDate || filters?.endDate) {
      where.date = {
        ...(filters.startDate && { gte: filters.startDate }),
        ...(filters.endDate && { lte: filters.endDate }),
      };
    }

    return prisma.attendance.findMany({
      where,
      include: attendanceInclude,
      orderBy: {
        date: 'desc',
      },
    });
  }

  /**
   * Creates attendance or updates the existing student's
   * attendance for the same calendar day.
   *
   * When an existing record changes, its previous status
   * and remarks are stored in AttendanceVersion.
   */
  async create(data: {
    studentId: number;
    classId: number;
    date: Date;
    status: AttendanceStatus;
    markedById: number;
    remarks?: string | null;
  }): Promise<Attendance> {
    const { start, end } = this.getDayRange(data.date);

    return prisma.$transaction(async (tx) => {
      const existing = await tx.attendance.findFirst({
        where: {
          studentId: data.studentId,
          date: {
            gte: start,
            lte: end,
          },
        },
      });

      if (existing) {
        await tx.attendanceVersion.create({
          data: {
            attendanceId: existing.id,
            status: existing.status,
            remarks: existing.remarks,
            recordedById: data.markedById,
          },
        });

        return tx.attendance.update({
          where: { id: existing.id },
          data: {
            classId: data.classId,
            date: start,
            status: data.status,
            markedById: data.markedById,
            remarks: data.remarks ?? null,
          },
          include: attendanceInclude,
        });
      }

      return tx.attendance.create({
        data: {
          studentId: data.studentId,
          classId: data.classId,
          date: start,
          status: data.status,
          markedById: data.markedById,
          remarks: data.remarks ?? null,
        },
        include: attendanceInclude,
      });
    });
  }

  async update(
    id: number,
    data: {
      status?: AttendanceStatus;
      remarks?: string | null;
    },
    actorId?: number
  ): Promise<Attendance> {
    return prisma.$transaction(async (tx) => {
      const existing = await tx.attendance.findUnique({
        where: { id },
      });

      if (!existing) {
        throw new Error('Attendance record not found');
      }

      if (actorId !== undefined) {
        await tx.attendanceVersion.create({
          data: {
            attendanceId: id,
            status: existing.status,
            remarks: existing.remarks,
            recordedById: actorId,
          },
        });
      }

      return tx.attendance.update({
        where: { id },
        data,
        include: attendanceInclude,
      });
    });
  }

  async delete(id: number): Promise<void> {
    await prisma.attendance.delete({
      where: { id },
    });
  }

  async getSummary(filters?: {
    startDate?: Date;
    endDate?: Date;
    classId?: number;
  }) {
    const where: Prisma.AttendanceWhereInput = {};

    if (filters?.startDate || filters?.endDate) {
      where.date = {
        ...(filters.startDate && { gte: filters.startDate }),
        ...(filters.endDate && { lte: filters.endDate }),
      };
    }

    if (filters?.classId !== undefined) {
      where.classId = filters.classId;
    }

    const records = await prisma.attendance.findMany({
      where,
      select: {
        status: true,
      },
    });

    return {
      total: records.length,
      present: records.filter((r) => r.status === 'PRESENT').length,
      absent: records.filter((r) => r.status === 'ABSENT').length,
      late: records.filter((r) => r.status === 'LATE').length,
      excused: records.filter((r) => r.status === 'EXCUSED').length,
    };
  }
}

export const attendanceRepository = new AttendanceRepository();
