"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.attendanceRepository = exports.AttendanceRepository = void 0;
const database_1 = require("../config/database");
class AttendanceRepository {
    async findById(id) {
        return database_1.prisma.attendance.findUnique({
            where: { id },
        });
    }
    async findByStudentAndDate(studentId, date) {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        return database_1.prisma.attendance.findFirst({
            where: {
                studentId,
                attendanceDate: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
            },
        });
    }
    async findByClassAndDate(classId, date) {
        const startOfDay = new Date(date);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(date);
        endOfDay.setHours(23, 59, 59, 999);
        return database_1.prisma.attendance.findMany({
            where: {
                classId,
                attendanceDate: {
                    gte: startOfDay,
                    lte: endOfDay,
                },
            },
        });
    }
    async findByStudent(studentId, filters) {
        const where = {
            studentId,
        };
        if (filters?.startDate || filters?.endDate) {
            where.attendanceDate = {
                ...(filters.startDate && { gte: filters.startDate }),
                ...(filters.endDate && { lte: filters.endDate }),
            };
        }
        return database_1.prisma.attendance.findMany({
            where,
            orderBy: {
                attendanceDate: 'desc',
            },
        });
    }
    async create(data) {
        const existing = await database_1.prisma.attendance.findFirst({
            where: {
                studentId: data.studentId,
                attendanceDate: data.attendanceDate,
            },
        });
        if (existing) {
            return database_1.prisma.attendance.update({
                where: { id: existing.id },
                data: {
                    status: data.status,
                    recordedById: data.recordedById,
                    remarks: data.remarks,
                    updatedAt: new Date(),
                },
            });
        }
        return database_1.prisma.attendance.create({
            data: {
                studentId: data.studentId,
                classId: data.classId,
                attendanceDate: data.attendanceDate,
                status: data.status,
                recordedById: data.recordedById,
                remarks: data.remarks,
            },
        });
    }
    async update(id, data) {
        return database_1.prisma.attendance.update({
            where: { id },
            data,
        });
    }
    async delete(id) {
        await database_1.prisma.attendance.delete({
            where: { id },
        });
    }
    async getSummary(filters) {
        const where = {};
        if (filters?.startDate || filters?.endDate) {
            where.attendanceDate = {
                ...(filters.startDate && { gte: filters.startDate }),
                ...(filters.endDate && { lte: filters.endDate }),
            };
        }
        if (filters?.classId !== undefined) {
            where.classId = filters.classId;
        }
        const records = await database_1.prisma.attendance.findMany({
            where,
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
exports.AttendanceRepository = AttendanceRepository;
exports.attendanceRepository = new AttendanceRepository();
//# sourceMappingURL=attendance.repository.js.map