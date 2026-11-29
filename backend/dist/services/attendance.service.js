"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attendanceService = exports.AttendanceService = void 0;
const attendance_repository_1 = require("../repositories/attendance.repository");
const student_repository_1 = require("../repositories/student.repository");
const auditLog_repository_1 = require("../repositories/auditLog.repository");
const database_1 = require("../config/database");
class AttendanceService {
    /**
     * Record attendance for one student.
     *
     * The authenticated actor is the person who records attendance.
     * An approved permission covering the date prevents an ordinary
     * ABSENT record from being saved as an unexcused absence.
     */
    async recordAttendance(data, actorId) {
        const student = await student_repository_1.studentRepository.findById(data.studentId);
        if (!student) {
            const error = new Error('Student not found');
            error.statusCode = 404;
            error.code = 'STUDENT_NOT_FOUND';
            throw error;
        }
        if (Number.isNaN(data.attendanceDate.getTime())) {
            const error = new Error('Invalid attendance date');
            error.statusCode = 400;
            error.code = 'INVALID_ATTENDANCE_DATE';
            throw error;
        }
        const startOfDay = new Date(data.attendanceDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(data.attendanceDate);
        endOfDay.setHours(23, 59, 59, 999);
        const permissions = await database_1.prisma.permissionRequest.findMany({
            where: {
                studentId: data.studentId,
                status: 'APPROVED',
                startDate: {
                    lte: endOfDay,
                },
                expectedReturnDate: {
                    gte: startOfDay,
                },
            },
        });
        const permission = permissions[0];
        const excused = Boolean(permission && data.status === 'ABSENT');
        const approvalInfo = permission
            ? {
                id: permission.id,
                reason: permission.reason,
                startDate: permission.startDate,
                expectedReturnDate: permission.expectedReturnDate,
            }
            : undefined;
        const finalStatus = excused
            ? 'EXCUSED'
            : data.status;
        const attendanceData = {
            studentId: data.studentId,
            classId: data.classId,
            attendanceDate: data.attendanceDate,
            status: finalStatus,
            recordedById: actorId,
            remarks: data.remarks,
        };
        const attendance = await attendance_repository_1.attendanceRepository.create(attendanceData, actorId);
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'RECORD_ATTENDANCE',
            entityType: 'Attendance',
            entityId: attendance.id,
            newValues: {
                studentId: data.studentId,
                classId: data.classId,
                attendanceDate: data.attendanceDate,
                status: finalStatus,
                excused,
                approvalInfo,
            },
        });
        const result = await attendance_repository_1.attendanceRepository.findById(attendance.id);
        if (!result) {
            const error = new Error('Attendance was recorded but could not be retrieved');
            error.statusCode = 500;
            error.code = 'ATTENDANCE_RETRIEVAL_FAILED';
            throw error;
        }
        return {
            ...result,
            excused,
            approvalInfo,
        };
    }
    /**
     * Retrieve attendance history for a student.
     *
     * IMPORTANT: This method currently performs parent-child verification.
     * It should only be called through a parent-authorized route until
     * separate teacher and administrator access checks are implemented.
     */
    async getStudentAttendanceHistory(studentId, parentId, filters) {
        await parentStudentLinkService.verifyParentCanAccessStudent(parentId, studentId);
        const student = await student_repository_1.studentRepository.findById(studentId);
        if (!student) {
            const error = new Error('Student not found');
            error.statusCode = 404;
            error.code = 'STUDENT_NOT_FOUND';
            throw error;
        }
        const records = await attendance_repository_1.attendanceRepository.findByStudent(studentId);
        const attendance = records.filter((record) => {
            const recordDate = new Date(record.attendanceDate);
            if (filters?.startDate &&
                recordDate < filters.startDate) {
                return false;
            }
            if (filters?.endDate &&
                recordDate > filters.endDate) {
                return false;
            }
            return true;
        });
        const excusedCount = attendance.filter((record) => record.status === 'EXCUSED').length;
        return {
            attendance,
            excusedCount,
            totalCount: attendance.length,
        };
    }
    /**
     * Retrieve attendance records for a class on a given date.
     *
     * totalStudents currently represents the number of students with
     * attendance records, not the complete class roster.
     * A class-student repository query is needed for the true roster count.
     */
    async getClassAttendance(classId, date, _actorId) {
        if (Number.isNaN(date.getTime())) {
            const error = new Error('Invalid attendance date');
            error.statusCode = 400;
            error.code = 'INVALID_ATTENDANCE_DATE';
            throw error;
        }
        const attendance = await attendance_repository_1.attendanceRepository.findByClassAndDate(classId, date);
        const presentCount = attendance.filter((record) => record.status === 'PRESENT').length;
        return {
            attendance,
            totalStudents: attendance.length,
            presentCount,
        };
    }
}
exports.AttendanceService = AttendanceService;
exports.attendanceService = new AttendanceService();
//# sourceMappingURL=attendance.service.js.map