"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const attendance_service_1 = require("../services/attendance.service");
const attendance_repository_1 = require("../repositories/attendance.repository");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const router = (0, express_1.Router)();
// ==========================================
// POST /api/attendance
// Record daily attendance for a student
// Access: Teacher, Headmaster, Administrator
// ==========================================
router.post('/', auth_1.authenticate, (0, rbac_1.authorize)('TEACHER', 'HEADMASTER', 'ADMINISTRATOR'), async (req, res, next) => {
    try {
        const authReq = req;
        const { studentId, classId, attendanceDate, status, remarks, } = req.body;
        const parsedStudentId = Number(studentId);
        const parsedClassId = classId === undefined || classId === null || classId === ''
            ? null
            : Number(classId);
        const date = new Date(attendanceDate);
        if (!Number.isInteger(parsedStudentId) || parsedStudentId <= 0) {
            res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_STUDENT_ID',
                    message: 'A valid student ID is required.',
                },
            });
            return;
        }
        if (parsedClassId !== null &&
            (!Number.isInteger(parsedClassId) || parsedClassId <= 0)) {
            res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_CLASS_ID',
                    message: 'A valid class ID is required.',
                },
            });
            return;
        }
        if (!attendanceDate || Number.isNaN(date.getTime())) {
            res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_ATTENDANCE_DATE',
                    message: 'A valid attendance date is required.',
                },
            });
            return;
        }
        if (!['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'].includes(status)) {
            res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_ATTENDANCE_STATUS',
                    message: 'Attendance status must be PRESENT, ABSENT, LATE or EXCUSED.',
                },
            });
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
        const result = await attendance_service_1.attendanceService.recordAttendance({
            studentId: parsedStudentId,
            classId: parsedClassId,
            attendanceDate: date,
            status,
            recordedById: authReq.user.id,
            remarks,
        }, authReq.user.id);
        res.status(201).json({
            success: true,
            message: 'Attendance recorded successfully.',
            data: result,
            meta: {
                action: 'recordAttendance',
            },
        });
    }
    catch (err) {
        next(err);
    }
});
// ==========================================
// GET /api/attendance/student/:studentId
// Get attendance history for a student
// Access: Parent, Teacher, Headmaster, Administrator
// ==========================================
router.get('/student/:studentId', auth_1.authenticate, (0, rbac_1.authorize)('PARENT', 'TEACHER', 'HEADMASTER', 'ADMINISTRATOR'), async (req, res, next) => {
    try {
        const authReq = req;
        const studentId = Number(req.params.studentId);
        if (!Number.isInteger(studentId) || studentId <= 0) {
            res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_STUDENT_ID',
                    message: 'A valid student ID is required.',
                },
            });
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
        const filters = {};
        if (req.query.startDate) {
            const startDate = new Date(req.query.startDate);
            if (Number.isNaN(startDate.getTime())) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'INVALID_START_DATE',
                        message: 'Invalid start date.',
                    },
                });
                return;
            }
            filters.startDate = startDate;
        }
        if (req.query.endDate) {
            const endDate = new Date(req.query.endDate);
            if (Number.isNaN(endDate.getTime())) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'INVALID_END_DATE',
                        message: 'Invalid end date.',
                    },
                });
                return;
            }
            filters.endDate = endDate;
        }
        const result = await attendance_service_1.attendanceService.getStudentAttendanceHistory(studentId, authReq.user.id, filters);
        res.json({
            success: true,
            message: 'Student attendance history retrieved successfully.',
            data: result,
            meta: {
                action: 'getStudentAttendance',
            },
        });
    }
    catch (err) {
        next(err);
    }
});
// ==========================================
// GET /api/attendance/class/:classId
// Get attendance for a class on a specific date
// Access: Teacher, Headmaster, Administrator
// ==========================================
router.get('/class/:classId', auth_1.authenticate, (0, rbac_1.authorize)('TEACHER', 'HEADMASTER', 'ADMINISTRATOR'), async (req, res, next) => {
    try {
        const authReq = req;
        const classId = Number(req.params.classId);
        if (!Number.isInteger(classId) || classId <= 0) {
            res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_CLASS_ID',
                    message: 'A valid class ID is required.',
                },
            });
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
            ? new Date(req.query.date)
            : new Date();
        if (Number.isNaN(date.getTime())) {
            res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_DATE',
                    message: 'Invalid attendance date.',
                },
            });
            return;
        }
        const result = await attendance_service_1.attendanceService.getClassAttendance(classId, date, authReq.user.id);
        res.json({
            success: true,
            message: 'Class attendance retrieved successfully.',
            data: result,
            meta: {
                action: 'getClassAttendance',
            },
        });
    }
    catch (err) {
        next(err);
    }
});
// ==========================================
// GET /api/attendance/summary
// Get attendance summary with filters
// Access: Headmaster, Administrator
// ==========================================
router.get('/summary', auth_1.authenticate, (0, rbac_1.authorize)('HEADMASTER', 'ADMINISTRATOR'), async (req, res, next) => {
    try {
        const filters = {};
        if (req.query.startDate) {
            const startDate = new Date(req.query.startDate);
            if (Number.isNaN(startDate.getTime())) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'INVALID_START_DATE',
                        message: 'Invalid start date.',
                    },
                });
                return;
            }
            filters.startDate = startDate;
        }
        if (req.query.endDate) {
            const endDate = new Date(req.query.endDate);
            if (Number.isNaN(endDate.getTime())) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'INVALID_END_DATE',
                        message: 'Invalid end date.',
                    },
                });
                return;
            }
            filters.endDate = endDate;
        }
        if (req.query.classId) {
            const classId = Number(req.query.classId);
            if (!Number.isInteger(classId) || classId <= 0) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: 'INVALID_CLASS_ID',
                        message: 'A valid class ID is required.',
                    },
                });
                return;
            }
            filters.classId = classId;
        }
        const summary = await attendance_repository_1.attendanceRepository.getSummary(filters);
        res.json({
            success: true,
            message: 'Attendance summary retrieved successfully.',
            data: summary,
            meta: {
                action: 'getAttendanceSummary',
            },
        });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=attendance.routes.js.map