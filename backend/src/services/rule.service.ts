import {
  ruleRepository,
  type RuleWithDetails,
  type CreateRuleData,
  type UpdateRuleData,
} from '../repositories/rule.repository';

import { auditLogRepository } from '../repositories/auditLog.repository';

export class RuleService {
  async create(
    data: CreateRuleData,
    actorId: number
  ): Promise<RuleWithDetails> {
    const deductionPoints = data.deductionPoints ?? 0;

    if (!Number.isInteger(deductionPoints) || deductionPoints < 0) {
      const err: any = new Error('Deduction points must be a non-negative integer');
      err.statusCode = 422;
      err.code = 'INVALID_DEDUCTION_POINTS';
      throw err;
    }

    const rule = await ruleRepository.create({
      ...data,
      deductionPoints,
      createdById: actorId,
    });

    await auditLogRepository.create({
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

    const ruleWithDetails = await ruleRepository.findById(rule.id);

    if (!ruleWithDetails) {
      throw new Error('Rule created but could not be retrieved');
    }

    return ruleWithDetails;
  }

  async getById(id: number): Promise<RuleWithDetails | null> {
    return ruleRepository.findById(id);
  }

  async list(filters?: {
    category?: string;
    isActive?: boolean;
  }): Promise<RuleWithDetails[]> {
    return ruleRepository.list(filters);
  }

  async update(
    id: number,
    data: UpdateRuleData,
    actorId: number
  ): Promise<RuleWithDetails> {
    const existing = await ruleRepository.findById(id);

    if (!existing) {
      const err: any = new Error('Rule not found');
      err.statusCode = 404;
      err.code = 'RULE_NOT_FOUND';
      throw err;
    }

    if (data.deductionPoints !== undefined) {
      if (!Number.isInteger(data.deductionPoints) || data.deductionPoints < 0) {
        const err: any = new Error('Deduction points must be a non-negative integer');
        err.statusCode = 422;
        err.code = 'INVALID_DEDUCTION_POINTS';
        throw err;
      }
    }

    const updated = await ruleRepository.update(id, data);

    await auditLogRepository.create({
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

    const ruleWithDetails = await ruleRepository.findById(id);

    if (!ruleWithDetails) {
      throw new Error('Rule updated but could not be retrieved');
    }

    return ruleWithDetails;
  }

  async setActive(
    id: number,
    isActive: boolean,
    actorId: number
  ): Promise<RuleWithDetails> {
    const existing = await ruleRepository.findById(id);

    if (!existing) {
      const err: any = new Error('Rule not found');
      err.statusCode = 404;
      err.code = 'RULE_NOT_FOUND';
      throw err;
    }

    const updated = await ruleRepository.update(id, { isActive });

    await auditLogRepository.create({
      userId: actorId,
      action: isActive ? 'ACTIVATE_RULE' : 'DEACTIVATE_RULE',
      entityType: 'Rule',
      entityId: id,
      oldValues: { isActive: existing.isActive },
      newValues: { isActive: updated.isActive },
    });

    const ruleWithDetails = await ruleRepository.findById(id);

    if (!ruleWithDetails) {
      throw new Error('Rule could not be retrieved');
    }

    return ruleWithDetails;
  }
}

export const ruleService = new RuleService();
