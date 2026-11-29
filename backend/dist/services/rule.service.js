"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ruleService = exports.RuleService = void 0;
const rule_repository_1 = require("../repositories/rule.repository");
const auditLog_repository_1 = require("../repositories/auditLog.repository");
class RuleService {
    async create(data, actorId) {
        const deductionPoints = data.deductionPoints ?? 0;
        if (!Number.isInteger(deductionPoints) || deductionPoints < 0) {
            const err = new Error('Deduction points must be a non-negative integer');
            err.statusCode = 422;
            err.code = 'INVALID_DEDUCTION_POINTS';
            throw err;
        }
        const rule = await rule_repository_1.ruleRepository.create({
            ...data,
            deductionPoints,
            createdById: actorId,
        });
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'CREATE_RULE',
            entityType: 'Rule',
            entityId: rule.id,
            newValues: {
                title: rule.title,
                description: rule.description,
                category: rule.category,
                deductionPoints: rule.deductionPoints,
                isActive: rule.isActive,
            },
        });
        const ruleWithDetails = await rule_repository_1.ruleRepository.findById(rule.id);
        if (!ruleWithDetails) {
            throw new Error('Rule created but could not be retrieved');
        }
        return ruleWithDetails;
    }
    async getById(id) {
        return rule_repository_1.ruleRepository.findById(id);
    }
    async list(filters) {
        return rule_repository_1.ruleRepository.list(filters);
    }
    async update(id, data, actorId) {
        const existing = await rule_repository_1.ruleRepository.findById(id);
        if (!existing) {
            const err = new Error('Rule not found');
            err.statusCode = 404;
            err.code = 'RULE_NOT_FOUND';
            throw err;
        }
        if (data.deductionPoints !== undefined) {
            if (!Number.isInteger(data.deductionPoints) || data.deductionPoints < 0) {
                const err = new Error('Deduction points must be a non-negative integer');
                err.statusCode = 422;
                err.code = 'INVALID_DEDUCTION_POINTS';
                throw err;
            }
        }
        const updated = await rule_repository_1.ruleRepository.update(id, data);
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'UPDATE_RULE',
            entityType: 'Rule',
            entityId: id,
            oldValues: {
                title: existing.title,
                description: existing.description,
                category: existing.category,
                deductionPoints: existing.deductionPoints,
                isActive: existing.isActive,
            },
            newValues: {
                title: updated.title,
                description: updated.description,
                category: updated.category,
                deductionPoints: updated.deductionPoints,
                isActive: updated.isActive,
            },
        });
        const ruleWithDetails = await rule_repository_1.ruleRepository.findById(id);
        if (!ruleWithDetails) {
            throw new Error('Rule updated but could not be retrieved');
        }
        return ruleWithDetails;
    }
    async setActive(id, isActive, actorId) {
        const existing = await rule_repository_1.ruleRepository.findById(id);
        if (!existing) {
            const err = new Error('Rule not found');
            err.statusCode = 404;
            err.code = 'RULE_NOT_FOUND';
            throw err;
        }
        const updated = await rule_repository_1.ruleRepository.update(id, { isActive });
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: isActive ? 'ACTIVATE_RULE' : 'DEACTIVATE_RULE',
            entityType: 'Rule',
            entityId: id,
            oldValues: { isActive: existing.isActive },
            newValues: { isActive: updated.isActive },
        });
        const ruleWithDetails = await rule_repository_1.ruleRepository.findById(id);
        if (!ruleWithDetails) {
            throw new Error('Rule could not be retrieved');
        }
        return ruleWithDetails;
    }
}
exports.RuleService = RuleService;
exports.ruleService = new RuleService();
//# sourceMappingURL=rule.service.js.map