
import { Router, Request, Response, NextFunction } from 'express';
import type { AttendanceStatus } from '@prisma/client';

import { attendanceService } from '../services/attendance.service';
import { attendanceRepository } from '../repositories/attendance.repository';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { AuthRequest } from '../types';

const router = Router();

const VALID_STATUSES: AttendanceStatus[] = [
  'PRESENT',
  'ABSENT',
  'LATE',
  'EXCUSED',
];

function getAuthRequest(req: Request): AuthRequest {
  return req as unknown as AuthRequest;
}

function sendValidationError(
  res: Response,
  code: string,
  message: string
): void {
  res.status(400).json({
    success: false,
    error: {
      code,
      message,
    },
  });
}

// ==========================================
// POST /api/attendance
// Record daily attendance for one student
// Access: Teacher, Headmaster, Administrator
// ==========================================

router.post(
  '/',
  authenticate,
  authorize('TEACHER', 'HEADMASTER', 'ADMINISTRATOR'),
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const authReq = getAuthRequest(req);

      const {
        studentId,
        classId,
        attendanceDate,
        status,
        remarks,
      } = req.body;

      const parsedStudentId = Number(studentId);

      const parsedClassId =
        classId === undefined || classId === null || classId === ''
          ? undefined
          : Number(classId);

      const date = new Date(attendanceDate);

      if (
        !Number.isInteger(parsedStudentId) ||
        parsedStudentId <= 0
      ) {
        sendValidationError(
          res,
          'INVALID_STUDENT_ID',
          'A valid student ID is required.'
        );
        return;
      }

      if (
        parsedClassId !== undefined &&
        (!Number.isInteger(parsedClassId) || parsedClassId <= 0)
      ) {
        sendValidationError(
          res,
          'INVALID_CLASS_ID',
          'A valid class ID is required.'
        );
        return;
      }

      if (!attendanceDate || Number.isNaN(date.getTime())) {
        sendValidationError(
          res,
          'INVALID_ATTENDANCE_DATE',
          'A valid attendance date is required.'
        );
        return;
      }

      if (!VALID_STATUSES.includes(status as AttendanceStatus)) {
        sendValidationError(
          res,
          'INVALID_ATTENDANCE_STATUS',
          'Attendance status must be PRESENT, ABSENT, LATE or EXCUSED.'
        );
        return;
      }

      if (!authReq.user?.id) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHENTICATED',
            message: 'Authentication required.',
          },
        });
        return;
      }

      const result = await attendanceService.recordAttendance(
        {
          studentId: parsedStudentId,
          classId: parsedClassId,
          attendanceDate: date,
          status: status as AttendanceStatus,
          remarks,
        },
        authReq.user.id
      );

      res.status(201).json({
        success: true,
        message: 'Attendance recorded successfully.',
        data: result,
        meta: {
          action: 'recordAttendance',
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// ==========================================
// GET /api/attendance/student/:studentId
// Get attendance history for a student
// Access: Teacher, Headmaster, Administrator
// ==========================================

router.get(
  '/student/:studentId',
  authenticate,
  authorize('TEACHER', 'HEADMASTER', 'ADMINISTRATOR'),
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const authReq = getAuthRequest(req);
      const studentId = Number(req.params.studentId);

      if (!Number.isInteger(studentId) || studentId <= 0) {
        sendValidationError(
          res,
          'INVALID_STUDENT_ID',
          'A valid student ID is required.'
        );
        return;
      }

      if (!authReq.user?.id) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHENTICATED',
            message: 'Authentication required.',
          },
        });
        return;
      }

      const filters: {
        startDate?: Date;
        endDate?: Date;
      } = {};

      if (req.query.startDate) {
        const startDate = new Date(req.query.startDate as string);

        if (Number.isNaN(startDate.getTime())) {
          sendValidationError(
            res,
            'INVALID_START_DATE',
            'Invalid start date.'
          );
          return;
        }

        filters.startDate = startDate;
      }

      if (req.query.endDate) {
        const endDate = new Date(req.query.endDate as string);

        if (Number.isNaN(endDate.getTime())) {
          sendValidationError(
            res,
            'INVALID_END_DATE',
            'Invalid end date.'
          );
          return;
        }

        filters.endDate = endDate;
      }

      const result = await attendanceService.getStudentAttendanceHistory(
        studentId,
        authReq.user.id,
        filters
      );

      res.json({
        success: true,
        message: 'Student attendance history retrieved successfully.',
        data: result,
        meta: {
          action: 'getStudentAttendance',
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// ==========================================
// GET /api/attendance/class/:classId
// Get attendance for a class on a specific date
// Access: Teacher, Headmaster, Administrator
// ==========================================

router.get(
  '/class/:classId',
  authenticate,
  authorize('TEACHER', 'HEADMASTER', 'ADMINISTRATOR'),
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const authReq = getAuthRequest(req);
      const classId = Number(req.params.classId);

      if (!Number.isInteger(classId) || classId <= 0) {
        sendValidationError(
          res,
          'INVALID_CLASS_ID',
          'A valid class ID is required.'
        );
        return;
      }

      if (!authReq.user?.id) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHENTICATED',
            message: 'Authentication required.',
          },
        });
        return;
      }

      const date = req.query.date
        ? new Date(req.query.date as string)
        : new Date();

      if (Number.isNaN(date.getTime())) {
        sendValidationError(
          res,
          'INVALID_DATE',
          'Invalid attendance date.'
        );
        return;
      }

      const result = await attendanceService.getClassAttendance(
        classId,
        date,
        authReq.user.id
      );

      res.json({
        success: true,
        message: 'Class attendance retrieved successfully.',
        data: result,
        meta: {
          action: 'getClassAttendance',
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

// ==========================================
// GET /api/attendance/summary
// Get attendance summary with optional filters
// Access: Headmaster, Administrator
// ==========================================

router.get(
  '/summary',
  authenticate,
  authorize('HEADMASTER', 'ADMINISTRATOR'),
  async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const filters: {
        startDate?: Date;
        endDate?: Date;
        classId?: number;
      } = {};

      if (req.query.startDate) {
        const startDate = new Date(req.query.startDate as string);

        if (Number.isNaN(startDate.getTime())) {
          sendValidationError(
            res,
            'INVALID_START_DATE',
            'Invalid start date.'
          );
          return;
        }

        filters.startDate = startDate;
      }

      if (req.query.endDate) {
        const endDate = new Date(req.query.endDate as string);

        if (Number.isNaN(endDate.getTime())) {
          sendValidationError(
            res,
            'INVALID_END_DATE',
            'Invalid end date.'
          );
          return;
        }

        // Include the complete selected end date.
        endDate.setHours(23, 59, 59, 999);
        filters.endDate = endDate;
      }

      if (req.query.classId) {
        const classId = Number(req.query.classId);

        if (!Number.isInteger(classId) || classId <= 0) {
          sendValidationError(
            res,
            'INVALID_CLASS_ID',
            'A valid class ID is required.'
          );
          return;
        }

        filters.classId = classId;
      }

      const summary = await attendanceRepository.getSummary(filters);

      res.json({
        success: true,
        message: 'Attendance summary retrieved successfully.',
        data: summary,
        meta: {
          action: 'getAttendanceSummary',
        },
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
