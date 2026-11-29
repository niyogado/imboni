"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanctionService = exports.SanctionService = void 0;
const sanction_repository_1 = require("../repositories/sanction.repository");
const incident_repository_1 = require("../repositories/incident.repository");
const rule_repository_1 = require("../repositories/rule.repository");
const auditLog_repository_1 = require("../repositories/auditLog.repository");
class SanctionService {
    async create(data, actorId) {
        // Sanctions can only be linked to approved incidents
        const incident = await incident_repository_1.incidentRepository.findById(data.incidentId);
        if (!incident) {
            const err = new Error('Incident not found');
            err.statusCode = 404;
            err.code = 'INCIDENT_NOT_FOUND';
            throw err;
        }
        if (incident.status !== 'APPROVED') {
            const err = new Error('Sanctions can only be linked to approved incidents');
            err.statusCode = 400;
            err.code = 'INCIDENT_NOT_APPROVED';
            throw err;
        }
        const rule = await rule_repository_1.ruleRepository.findById(data.ruleId);
        if (!rule) {
            const err = new Error('Rule not found');
            err.statusCode = 404;
            err.code = 'RULE_NOT_FOUND';
            throw err;
        }
        // Validate optional date range
        if (data.startDate &&
            data.endDate &&
            new Date(data.endDate) < new Date(data.startDate)) {
            const err = new Error('End date must not precede start date');
            err.statusCode = 422;
            err.code = 'INVALID_DATE_RANGE';
            throw err;
        }
        const penaltyPoints = data.penaltyPoints !== undefined ? data.penaltyPoints : rule.deductionPoints;
        const validPenaltyPoints = penaltyPoints ?? 0;
        if (!Number.isInteger(validPenaltyPoints) || validPenaltyPoints < 0) {
            const err = new Error('Penalty points must be a non-negative integer');
            err.statusCode = 422;
            err.code = 'INVALID_PENALTY_POINTS';
            throw err;
        }
        const sanction = await sanction_repository_1.sanctionRepository.create({
            incidentId: data.incidentId,
            ruleId: data.ruleId,
            issuedById: actorId,
            title: data.title,
            description: data.description,
            penaltyPoints: validPenaltyPoints,
            durationDays: data.durationDays,
            startDate: data.startDate ? new Date(data.startDate) : undefined,
            endDate: data.endDate ? new Date(data.endDate) : undefined,
        });
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'CREATE_SANCTION',
            entityType: 'Sanction',
            entityId: sanction.id,
            newValues: {
                incidentId: sanction.incidentId,
                ruleId: sanction.ruleId,
                title: sanction.title,
                penaltyPoints: sanction.penaltyPoints,
                durationDays: sanction.durationDays,
                startDate: sanction.startDate,
                endDate: sanction.endDate,
                isActive: sanction.isActive,
            },
        });
        const sanctionWithDetails = await sanction_repository_1.sanctionRepository.findById(sanction.id);
        if (!sanctionWithDetails) {
            throw new Error('Sanction created but could not be retrieved');
        }
        return sanctionWithDetails;
    }
    async getById(id) {
        return sanction_repository_1.sanctionRepository.findById(id);
    }
    async list(filters) {
        return sanction_repository_1.sanctionRepository.list(filters);
    }
    async update(id, data, actorId) {
        const existing = await sanction_repository_1.sanctionRepository.findById(id);
        if (!existing) {
            const err = new Error('Sanction not found');
            err.statusCode = 404;
            err.code = 'SANCTION_NOT_FOUND';
            throw err;
        }
        if (data.startDate !== undefined ||
            data.endDate !== undefined) {
            const startDate = data.startDate
                ? new Date(data.startDate)
                : existing.startDate;
            const endDate = data.endDate
                ? new Date(data.endDate)
                : existing.endDate;
            if (startDate && endDate && endDate < startDate) {
                const err = new Error('End date must not precede start date');
                err.statusCode = 422;
                err.code = 'INVALID_DATE_RANGE';
                throw err;
            }
        }
        if (data.penaltyPoints !== undefined) {
            const penaltyPoints = data.penaltyPoints ?? 0;
            if (!Number.isInteger(penaltyPoints) || penaltyPoints < 0) {
                const err = new Error('Penalty points must be a non-negative integer');
                err.statusCode = 422;
                err.code = 'INVALID_PENALTY_POINTS';
                throw err;
            }
        }
        const updated = await sanction_repository_1.sanctionRepository.update(id, data);
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'UPDATE_SANCTION',
            entityType: 'Sanction',
            entityId: id,
            oldValues: {
                title: existing.title,
                penaltyPoints: existing.penaltyPoints,
                durationDays: existing.durationDays,
                startDate: existing.startDate,
                endDate: existing.endDate,
                isActive: existing.isActive,
            },
            newValues: {
                title: updated.title,
                penaltyPoints: updated.penaltyPoints,
                durationDays: updated.durationDays,
                startDate: updated.startDate,
                endDate: updated.endDate,
                isActive: updated.isActive,
            },
        });
        const sanctionWithDetails = await sanction_repository_1.sanctionRepository.findById(id);
        if (!sanctionWithDetails) {
            throw new Error('Sanction updated but could not be retrieved');
        }
        return sanctionWithDetails;
    }
    async setActive(id, isActive, actorId) {
        const existing = await sanction_repository_1.sanctionRepository.findById(id);
        if (!existing) {
            const err = new Error('Sanction not found');
            err.statusCode = 404;
            err.code = 'SANCTION_NOT_FOUND';
            throw err;
        }
        const updated = await sanction_repository_1.sanctionRepository.update(id, { isActive });
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: isActive ? 'ACTIVATE_SANCTION' : 'DEACTIVATE_SANCTION',
            entityType: 'Sanction',
            entityId: id,
            oldValues: { isActive: existing.isActive },
            newValues: { isActive: updated.isActive },
        });
        const sanctionWithDetails = await sanction_repository_1.sanctionRepository.findById(id);
        if (!sanctionWithDetails) {
            throw new Error('Sanction could not be retrieved');
        }
        return sanctionWithDetails;
    }
}
exports.SanctionService = SanctionService;
exports.sanctionService = new SanctionService();
//# sourceMappingURL=sanction.service.js.map