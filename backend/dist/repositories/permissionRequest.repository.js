"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.studentPermissionRepository = exports.StudentPermissionRepository = void 0;
const database_1 = require("../config/database");
class StudentPermissionRepository {
    constructor() {
        this.detailsInclude = {
            student: {
                select: {
                    id: true,
                    studentNumber: true,
                    firstName: true,
                    lastName: true,
                },
            },
            grantedBy: {
                select: {
                    id: true,
                    firstName: true,
                    lastName: true,
                    role: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
        };
    }
    async findById(id) {
        return database_1.prisma.studentPermission.findUnique({
            where: { id },
            include: this.detailsInclude,
        });
    }
    async findByStudent(studentId) {
        return database_1.prisma.studentPermission.findMany({
            where: { studentId },
            include: this.detailsInclude,
            orderBy: { createdAt: 'desc' },
        });
    }
    async findByStatus(status) {
        return database_1.prisma.studentPermission.findMany({
            where: { status },
            include: this.detailsInclude,
            orderBy: { createdAt: 'asc' },
        });
    }
    async create(data) {
        return database_1.prisma.studentPermission.create({
            data: {
                studentId: data.studentId,
                permissionType: data.permissionType,
                reason: data.reason,
                destination: data.destination,
                grantedById: data.grantedById,
                departureDate: data.departureDate,
                returnDate: data.returnDate,
                status: data.status ?? 'ACTIVE',
            },
        });
    }
    async updateStatus(id, status) {
        return database_1.prisma.studentPermission.update({
            where: { id },
            data: { status },
        });
    }
    async cancel(id, cancellationReason) {
        return database_1.prisma.studentPermission.update({
            where: { id },
            data: {
                status: 'CANCELLED',
                cancellationReason,
                cancelledAt: new Date(),
            },
        });
    }
    async list(filters) {
        return database_1.prisma.studentPermission.findMany({
            where: {
                ...(filters?.status !== undefined && {
                    status: filters.status,
                }),
                ...(filters?.studentId !== undefined && {
                    studentId: filters.studentId,
                }),
            },
            include: this.detailsInclude,
            orderBy: { createdAt: 'desc' },
        });
    }
}
exports.StudentPermissionRepository = StudentPermissionRepository;
exports.studentPermissionRepository = new StudentPermissionRepository();
//# sourceMappingURL=permissionRequest.repository.js.map