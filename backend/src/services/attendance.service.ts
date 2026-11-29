
import { attendanceRepository } from '../repositories/attendance.repository';
import { studentRepository } from '../repositories/student.repository';
import { auditLogRepository } from '../repositories/auditLog.repository';
import { prisma } from '../config/database';
import type { AttendanceStatus } from '@prisma/client';

export interface AttendanceData {
  studentId: number;
  classId?: number | null;
  attendanceDate: Date;
  status: AttendanceStatus;
  remarks?: string;
}

export interface AttendanceWithDetails {
  id: number;
  studentId: number;
  classId: number;
  date: Date;
  status: AttendanceStatus;
  markedById: number;
  remarks: string | null;
  createdAt: Date;
  updatedAt: Date;
  student: {
    id: number;
    studentNumber: string;
    firstName: string;
    lastName: string;
  };
  class: {
    id: number;
    name: string;
    level: string;
  };
  markedBy: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  excused: boolean;
  approvalInfo?: {
    id: number;
    reason: string | null;
    departureDate: Date;
    returnDate: Date;
  };
}

function createServiceError(
  message: string,
  statusCode: number,
  code: string
) {
  const error = new Error(message) as Error & {
    statusCode: number;
    code: string;
  };

  error.statusCode = statusCode;
  error.code = code;

  return error;
}

export class AttendanceService {
  /**
   * Record daily attendance for one student.
   *
   * The database uses:
   * - Attendance.date
   * - Attendance.markedById
   *
   * The API continues accepting attendanceDate.
   */
  async recordAttendance(
    data: AttendanceData,
    actorId: number
  ): Promise<AttendanceWithDetails> {
    const student = await studentRepository.findById(data.studentId);

    if (!student) {
      throw createServiceError(
        'Student not found',
        404,
        'STUDENT_NOT_FOUND'
      );
    }

    if (
      !(data.attendanceDate instanceof Date) ||
      Number.isNaN(data.attendanceDate.getTime())
    ) {
      throw createServiceError(
        'Invalid attendance date',
        400,
        'INVALID_ATTENDANCE_DATE'
      );
    }

    // A student must be marked against their registered class.
    if (
      data.classId !== undefined &&
      data.classId !== null &&
      data.classId !== student.classId
    ) {
      throw createServiceError(
        'The selected class does not match the student class.',
        400,
        'STUDENT_CLASS_MISMATCH'
      );
    }

    const startOfDay = new Date(data.attendanceDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(data.attendanceDate);
    endOfDay.setHours(23, 59, 59, 999);

    // Only active permissions covering this date can excuse absence.
    const permission = await prisma.studentPermission.findFirst({
      where: {
        studentId: data.studentId,
        status: 'ACTIVE',
        departureDate: {
          not: null,
          lte: endOfDay,
        },
        returnDate: {
          not: null,
          gte: startOfDay,
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const excused = Boolean(
      permission && data.status === 'ABSENT'
    );

    const finalStatus: AttendanceStatus = excused
      ? 'EXCUSED'
      : data.status;

    const approvalInfo = permission
      ? {
          id: permission.id,
          reason: permission.reason,
          departureDate: permission.departureDate!,
          returnDate: permission.returnDate!,
        }
      : undefined;

    const attendance = await attendanceRepository.create({
      studentId: data.studentId,
      classId: student.classId,
      date: startOfDay,
      status: finalStatus,
      markedById: actorId,
      remarks: data.remarks,
    });

    await auditLogRepository.create({
      userId: actorId,
      action: 'RECORD_ATTENDANCE',
      entityType: 'Attendance',
      entityId: attendance.id,
      newValues: {
        studentId: data.studentId,
        classId: student.classId,
        date: startOfDay,
        status: finalStatus,
        excused,
        approvalInfo,
      },
    });

    return {
      ...attendance,
      excused,
      approvalInfo,
    };
  }

  /**
   * Retrieve student attendance history.
   *
   * Access control is enforced by the authenticated route.
   * Parent-child verification has been removed from this MVP.
   */
  async getStudentAttendanceHistory(
    studentId: number,
    _actorId: number,
    filters?: {
      startDate?: Date;
      endDate?: Date;
    }
  ): Promise<{
    attendance: AttendanceWithDetails[];
    excusedCount: number;
    totalCount: number;
  }> {
    const student = await studentRepository.findById(studentId);

    if (!student) {
      throw createServiceError(
        'Student not found',
        404,
        'STUDENT_NOT_FOUND'
      );
    }

    const records = await attendanceRepository.findByStudent(
      studentId,
      filters
    );

    const attendance: AttendanceWithDetails[] = records.map(
      (record) => ({
        ...record,
        excused: record.status === 'EXCUSED',
      })
    );

    const excusedCount = attendance.filter(
      (record) => record.status === 'EXCUSED'
    ).length;

    return {
      attendance,
      excusedCount,
      totalCount: attendance.length,
    };
  }

  /**
   * Retrieve attendance for a class on a specific date.
   *
   * totalStudents means students with recorded attendance,
   * not the complete class roster.
   */
  async getClassAttendance(
    classId: number,
    date: Date,
    _actorId: number
  ): Promise<{
    attendance: AttendanceWithDetails[];
    totalStudents: number;
    presentCount: number;
  }> {
    if (Number.isNaN(date.getTime())) {
      throw createServiceError(
        'Invalid attendance date',
        400,
        'INVALID_ATTENDANCE_DATE'
      );
    }

    const attendance = await attendanceRepository.findByClassAndDate(
      classId,
      date
    );

    const presentCount = attendance.filter(
      (record) => record.status === 'PRESENT'
    ).length;

    return {
      attendance: attendance.map((record) => ({
        ...record,
        excused: record.status === 'EXCUSED',
      })),
      totalStudents: attendance.length,
      presentCount,
    };
  }
}

export const attendanceService = new AttendanceService();
