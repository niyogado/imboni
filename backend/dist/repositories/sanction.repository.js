"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanctionRepository = exports.SanctionRepository = void 0;
const database_1 = require("../config/database");
class SanctionRepository {
    async findById(id) {
        return database_1.prisma.sanction.findUnique({
            where: { id },
            include: {
                rule: {
                    select: {
                        id: true,
                        title: true,
                        category: true,
                        deductionPoints: true,
                        isActive: true,
                    },
                },
                incident: {
                    select: {
                        id: true,
                        title: true,
                        status: true,
                        date: true,
                        studentId: true,
                        student: {
                            select: {
                                id: true,
                                studentNumber: true,
                                firstName: true,
                                lastName: true,
                                conductScore: true,
                            },
                        },
                    },
                },
                issuedBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });
    }
    async create(data) {
        return database_1.prisma.sanction.create({
            data: {
                incidentId: data.incidentId,
                ruleId: data.ruleId,
                title: data.title,
                description: data.description ?? null,
                penaltyPoints: data.penaltyPoints ?? null,
                durationDays: data.durationDays ?? null,
                startDate: data.startDate ?? null,
                endDate: data.endDate ?? null,
                issuedById: data.issuedById,
                issuedAt: new Date(),
                isActive: true,
            },
        });
    }
    async update(id, data) {
        return database_1.prisma.sanction.update({
            where: { id },
            data: {
                ...(data.title !== undefined && { title: data.title }),
                ...(data.description !== undefined && { description: data.description }),
                ...(data.penaltyPoints !== undefined && {
                    penaltyPoints: data.penaltyPoints,
                }),
                ...(data.durationDays !== undefined && {
                    durationDays: data.durationDays,
                }),
                ...(data.startDate !== undefined && { startDate: data.startDate }),
                ...(data.endDate !== undefined && { endDate: data.endDate }),
                ...(data.isActive !== undefined && { isActive: data.isActive }),
            },
        });
    }
    async list(filters) {
        return database_1.prisma.sanction.findMany({
            where: {
                ...(filters?.incidentId !== undefined && {
                    incidentId: filters.incidentId,
                }),
                ...(filters?.ruleId !== undefined && { ruleId: filters.ruleId }),
                ...(filters?.isActive !== undefined && { isActive: filters.isActive }),
            },
            include: {
                rule: {
                    select: {
                        id: true,
                        title: true,
                        category: true,
                        deductionPoints: true,
                        isActive: true,
                    },
                },
                incident: {
                    select: {
                        id: true,
                        title: true,
                        status: true,
                        date: true,
                        studentId: true,
                        student: {
                            select: {
                                id: true,
                                studentNumber: true,
                                firstName: true,
                                lastName: true,
                                conductScore: true,
                            },
                        },
                    },
                },
                issuedBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
}
exports.SanctionRepository = SanctionRepository;
exports.sanctionRepository = new SanctionRepository();
//# sourceMappingURL=sanction.repository.js.map