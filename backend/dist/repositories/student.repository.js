"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.studentRepository = exports.StudentRepository = void 0;
const database_1 = require("../config/database");
class StudentRepository {
    async findById(id) {
        return database_1.prisma.student.findUnique({
            where: { id },
            include: {
                class: {
                    select: {
                        id: true,
                        name: true,
                        level: true,
                    },
                },
            },
        });
    }
    async findByStudentNumber(studentNumber) {
        return database_1.prisma.student.findUnique({
            where: { studentNumber },
        });
    }
    async create(data) {
        return database_1.prisma.student.create({
            data: {
                studentNumber: data.studentNumber,
                firstName: data.firstName,
                lastName: data.lastName,
                dateOfBirth: data.dateOfBirth ?? null,
                gender: data.gender ?? null,
                admissionDate: data.admissionDate,
                isActive: data.isActive ?? true,
                parentPhoneNumber: data.parentPhoneNumber ?? null,
                parentWhatsappNumber: data.parentWhatsappNumber ?? null,
                classId: data.classId,
            },
        });
    }
    async update(id, data) {
        return database_1.prisma.student.update({
            where: { id },
            data: {
                ...(data.firstName !== undefined && {
                    firstName: data.firstName,
                }),
                ...(data.lastName !== undefined && {
                    lastName: data.lastName,
                }),
                ...(data.dateOfBirth !== undefined && {
                    dateOfBirth: data.dateOfBirth,
                }),
                ...(data.gender !== undefined && {
                    gender: data.gender,
                }),
                ...(data.parentPhoneNumber !== undefined && {
                    parentPhoneNumber: data.parentPhoneNumber,
                }),
                ...(data.parentWhatsappNumber !== undefined && {
                    parentWhatsappNumber: data.parentWhatsappNumber,
                }),
                ...(data.classId !== undefined && {
                    classId: data.classId,
                }),
                ...(data.isActive !== undefined && {
                    isActive: data.isActive,
                }),
            },
        });
    }
    async updateConductScore(id, score, tx = database_1.prisma) {
        await tx.student.update({
            where: { id },
            data: { conductScore: score },
        });
    }
    async list(filters) {
        return database_1.prisma.student.findMany({
            where: {
                ...(filters?.classId !== undefined && {
                    classId: filters.classId,
                }),
                ...(filters?.isActive !== undefined && {
                    isActive: filters.isActive,
                }),
            },
            include: {
                class: {
                    select: {
                        id: true,
                        name: true,
                        level: true,
                    },
                },
            },
            orderBy: {
                studentNumber: 'asc',
            },
        });
    }
}
exports.StudentRepository = StudentRepository;
exports.studentRepository = new StudentRepository();
//# sourceMappingURL=student.repository.js.map