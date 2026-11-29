"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.conductDeductionRepository = exports.ConductDeductionRepository = void 0;
const database_1 = require("../config/database");
class ConductDeductionRepository {
    async create(data, tx = database_1.prisma) {
        return tx.conductDeduction.create({
            data: {
                studentId: data.studentId,
                incidentId: data.incidentId,
                ...(data.ruleId !== undefined && { ruleId: data.ruleId }),
                pointsDeducted: data.pointsDeducted,
            },
        });
    }
    /** Returns the deduction recorded for an incident, if any (idempotency key). */
    async findByIncidentId(incidentId) {
        return database_1.prisma.conductDeduction.findUnique({
            where: { incidentId },
        });
    }
    async findByStudent(studentId) {
        return database_1.prisma.conductDeduction.findMany({
            where: { studentId },
            include: {
                incident: {
                    select: {
                        id: true,
                        title: true,
                        status: true,
                        date: true,
                    },
                },
                rule: {
                    select: {
                        id: true,
                        title: true,
                        deductionPoints: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
}
exports.ConductDeductionRepository = ConductDeductionRepository;
exports.conductDeductionRepository = new ConductDeductionRepository();
//# sourceMappingURL=conductDeduction.repository.js.map