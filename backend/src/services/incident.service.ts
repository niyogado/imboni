import { incidentRepository, type IncidentWithDetails } from '../repositories/incident.repository';
import { studentRepository } from '../repositories/student.repository';
import { conductDeductionRepository } from '../repositories/conductDeduction.repository';
import { auditLogRepository } from '../repositories/auditLog.repository';
import { prisma } from '../config/database';
import type { Prisma } from '@prisma/client';

export class IncidentService {
  async create(data: {
    studentId: number;
    title: string;
    description: string;
    category: string;
    date: Date;
    responsibleStaffId: number;
    status: string;
  }, actorId: number): Promise<IncidentWithDetails> {
    const student = await studentRepository.findById(data.studentId);
    if (!student) {
      const err: any = new Error('Student not found');
      err.statusCode = 404;
      err.code = 'STUDENT_NOT_FOUND';
      throw err;
    }

    const incident = await incidentRepository.create({
      studentId: data.studentId,
      title: data.title,
      description: data.description,
      category: data.category,
      date: data.date,
      responsibleStaffId: data.responsibleStaffId,
      status: data.status,
    });

    await auditLogRepository.create({
      userId: actorId,
      action: 'CREATE_INCIDENT',
      entityType: 'Incident',
      entityId: incident.id,
      newValues: { studentId: data.studentId, title: data.title, category: data.category, status: data.status },
    });

    return incidentRepository.findById(incident.id) as Promise<IncidentWithDetails>;
  }

  async getById(id: number): Promise<IncidentWithDetails | null> {
    return incidentRepository.findById(id);
  }

  async listForParent(studentId: number, parentId: number): Promise<IncidentWithDetails[]> {
    // Parent can only see approved incidents of linked children
    await parentStudentLinkService.verifyParentCanAccessStudent(parentId, studentId);

    const incidents = await incidentRepository.findByStudent(studentId, {
      status: 'APPROVED',
    });

    return incidents;
  }

  async listForStaff(filters?: { status?: string; studentId?: number; category?: string }): Promise<IncidentWithDetails[]> {
    return incidentRepository.list(filters);
  }

    async review(incidentId: number, actorId: number): Promise<IncidentWithDetails> {
      const existing = await incidentRepository.findById(incidentId);
      if (!existing) {
        const err: any = new Error('Incident not found');
        err.statusCode = 404;
        err.code = 'INCIDENT_NOT_FOUND';
        throw err;
      }

      if (existing.status !== 'RECORDED') {
        const err: any = new Error('Only recorded incidents can be reviewed');
        err.statusCode = 400;
        err.code = 'INVALID_STATUS_TRANSITION';
        throw err;
      }

      await incidentRepository.update(incidentId, { status: 'REVIEWED' });

      await auditLogRepository.create({
        userId: actorId,
        action: 'REVIEW_INCIDENT',
        entityType: 'Incident',
        entityId: incidentId,
        oldValues: { status: existing.status },
        newValues: { status: 'REVIEWED' },
      });

      return incidentRepository.findById(incidentId) as Promise<IncidentWithDetails>;
    }

    async approve(incidentId: number, actorId: number, decisionReason?: string): Promise<IncidentWithDetails> {
      const existing = await incidentRepository.findById(incidentId);
      if (!existing) {
        const err: any = new Error('Incident not found');
        err.statusCode = 404;
        err.code = 'INCIDENT_NOT_FOUND';
        throw err;
      }

      if (existing.status === 'REJECTED') {
        const err: any = new Error('A rejected incident cannot be approved');
        err.statusCode = 400;
        err.code = 'CANNOT_APPROVE_REJECTED';
        throw err;
      }

      // Idempotent: an incident already approved must not deduct conduct marks twice.
      const alreadyDeducted = await conductDeductionRepository.findByIncidentId(incidentId);

      if (existing.status === 'APPROVED') {
        if (alreadyDeducted) {
          return existing;
        }
        // Backfill: approved before conduct deductions existed, deduction not yet recorded.
        await this.applyConductDeduction(existing, actorId);
        const reapproved = await incidentRepository.findById(incidentId);
        if (!reapproved) {
          throw new Error('Incident could not be retrieved after approval');
        }
        return reapproved as IncidentWithDetails;
      }

      // Approve and deduct conduct marks atomically; each incident deducts only once.
      await prisma.$transaction(async (tx) => {
        await incidentRepository.approve(incidentId, actorId, decisionReason, tx);
        await this.applyConductDeduction(existing, actorId, tx);
      });

      await auditLogRepository.create({
        userId: actorId,
        action: 'APPROVE_INCIDENT',
        entityType: 'Incident',
        entityId: incidentId,
        oldValues: { status: existing.status },
        newValues: { status: 'APPROVED', decisionReason },
      });

      const approved = await incidentRepository.findById(incidentId);
      if (!approved) {
        throw new Error('Incident could not be retrieved after approval');
      }
      return approved as IncidentWithDetails;
    }

    /**
     * Deducts the linked rule's conduct points from the student's conduct score
     * (starting score 40/40, floored at 0) and records the deduction so it is
     * applied exactly once per incident.
     */
    private async applyConductDeduction(
      existing: IncidentWithDetails,
      actorId: number,
      tx: Prisma.TransactionClient = prisma
    ): Promise<void> {
      const rule = existing.rule;
      const pointsDeducted = rule?.deductionPoints ?? 0;

      if (!pointsDeducted || pointsDeducted <= 0) {
        return;
      }

      const student = existing.student;
      const currentScore = student?.conductScore ?? 40;
      const newScore = Math.max(0, currentScore - pointsDeducted);

      await studentRepository.updateConductScore(student.id, newScore, tx);

      const deduction = await conductDeductionRepository.create({
        studentId: student.id,
        incidentId: existing.id,
        ruleId: rule?.id ?? null,
        pointsDeducted,
      }, tx);

      await auditLogRepository.create({
        userId: actorId,
        action: 'CONDUCT_DEDUCTION',
        entityType: 'ConductDeduction',
        entityId: deduction.id,
        newValues: {
          studentId: student.id,
          incidentId: existing.id,
          ruleId: rule?.id ?? null,
          pointsDeducted,
          previousScore: currentScore,
          newScore,
        },
      }, tx);
    }

    async reject(incidentId: number, actorId: number, decisionReason?: string): Promise<IncidentWithDetails> {
      const existing = await incidentRepository.findById(incidentId);
      if (!existing) {
        const err: any = new Error('Incident not found');
        err.statusCode = 404;
        err.code = 'INCIDENT_NOT_FOUND';
        throw err;
      }

      const updated = await incidentRepository.reject(incidentId, actorId, decisionReason);

      await auditLogRepository.create({
        userId: actorId,
        action: 'REJECT_INCIDENT',
        entityType: 'Incident',
        entityId: incidentId,
        oldValues: { status: existing.status },
        newValues: { status: 'REJECTED', decisionReason },
      });

      return incidentRepository.findById(incidentId) as Promise<IncidentWithDetails>;
    }
  }

  export const incidentService = new IncidentService();