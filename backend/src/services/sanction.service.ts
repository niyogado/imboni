import {
  sanctionRepository,
  type SanctionWithDetails,
  type CreateSanctionData,
  type UpdateSanctionData,
} from '../repositories/sanction.repository';

import { incidentRepository } from '../repositories/incident.repository';
import { ruleRepository } from '../repositories/rule.repository';
import { auditLogRepository } from '../repositories/auditLog.repository';

export class SanctionService {
  async create(
    data: CreateSanctionData,
    actorId: number
  ): Promise<SanctionWithDetails> {
    // Sanctions can only be linked to approved incidents
    const incident = await incidentRepository.findById(data.incidentId);

    if (!incident) {
      const err: any = new Error('Incident not found');
      err.statusCode = 404;
      err.code = 'INCIDENT_NOT_FOUND';
      throw err;
    }

    if (incident.status !== 'APPROVED') {
      const err: any = new Error('Sanctions can only be linked to approved incidents');
      err.statusCode = 400;
      err.code = 'INCIDENT_NOT_APPROVED';
      throw err;
    }

    const rule = await ruleRepository.findById(data.ruleId);

    if (!rule) {
      const err: any = new Error('Rule not found');
      err.statusCode = 404;
      err.code = 'RULE_NOT_FOUND';
      throw err;
    }

    // Validate optional date range
    if (
      data.startDate &&
      data.endDate &&
      new Date(data.endDate) < new Date(data.startDate)
    ) {
      const err: any = new Error('End date must not precede start date');
      err.statusCode = 422;
      err.code = 'INVALID_DATE_RANGE';
      throw err;
    }

    const penaltyPoints =
      data.penaltyPoints !== undefined ? data.penaltyPoints : rule.deductionPoints;

    const validPenaltyPoints = penaltyPoints ?? 0;

    if (!Number.isInteger(validPenaltyPoints) || validPenaltyPoints < 0) {
      const err: any = new Error('Penalty points must be a non-negative integer');
      err.statusCode = 422;
      err.code = 'INVALID_PENALTY_POINTS';
      throw err;
    }

    const sanction = await sanctionRepository.create({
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

    await auditLogRepository.create({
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

    const sanctionWithDetails = await sanctionRepository.findById(sanction.id);

    if (!sanctionWithDetails) {
      throw new Error('Sanction created but could not be retrieved');
    }

    return sanctionWithDetails;
  }

  async getById(id: number): Promise<SanctionWithDetails | null> {
    return sanctionRepository.findById(id);
  }

  async list(filters?: {
    incidentId?: number;
    ruleId?: number;
    isActive?: boolean;
  }): Promise<SanctionWithDetails[]> {
    return sanctionRepository.list(filters);
  }

  async update(
    id: number,
    data: UpdateSanctionData,
    actorId: number
  ): Promise<SanctionWithDetails> {
    const existing = await sanctionRepository.findById(id);

    if (!existing) {
      const err: any = new Error('Sanction not found');
      err.statusCode = 404;
      err.code = 'SANCTION_NOT_FOUND';
      throw err;
    }

    if (
      data.startDate !== undefined ||
      data.endDate !== undefined
    ) {
      const startDate = data.startDate
        ? new Date(data.startDate)
        : existing.startDate;
      const endDate = data.endDate
        ? new Date(data.endDate)
        : existing.endDate;

      if (startDate && endDate && endDate < startDate) {
        const err: any = new Error('End date must not precede start date');
        err.statusCode = 422;
        err.code = 'INVALID_DATE_RANGE';
        throw err;
      }
    }

    if (data.penaltyPoints !== undefined) {
      const penaltyPoints = data.penaltyPoints ?? 0;
      if (!Number.isInteger(penaltyPoints) || penaltyPoints < 0) {
        const err: any = new Error('Penalty points must be a non-negative integer');
        err.statusCode = 422;
        err.code = 'INVALID_PENALTY_POINTS';
        throw err;
      }
    }

    const updated = await sanctionRepository.update(id, data);

    await auditLogRepository.create({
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

    const sanctionWithDetails = await sanctionRepository.findById(id);

    if (!sanctionWithDetails) {
      throw new Error('Sanction updated but could not be retrieved');
    }

    return sanctionWithDetails;
  }

  async setActive(
    id: number,
    isActive: boolean,
    actorId: number
  ): Promise<SanctionWithDetails> {
    const existing = await sanctionRepository.findById(id);

    if (!existing) {
      const err: any = new Error('Sanction not found');
      err.statusCode = 404;
      err.code = 'SANCTION_NOT_FOUND';
      throw err;
    }

    const updated = await sanctionRepository.update(id, { isActive });

    await auditLogRepository.create({
      userId: actorId,
      action: isActive ? 'ACTIVATE_SANCTION' : 'DEACTIVATE_SANCTION',
      entityType: 'Sanction',
      entityId: id,
      oldValues: { isActive: existing.isActive },
      newValues: { isActive: updated.isActive },
    });

    const sanctionWithDetails = await sanctionRepository.findById(id);

    if (!sanctionWithDetails) {
      throw new Error('Sanction could not be retrieved');
    }

    return sanctionWithDetails;
  }
}

export const sanctionService = new SanctionService();