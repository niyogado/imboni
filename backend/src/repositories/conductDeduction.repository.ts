import { prisma } from '../config/database';
import type { Prisma, ConductDeduction } from '@prisma/client';

export interface CreateConductDeductionData {
  studentId: number;
  incidentId: number;
  ruleId?: number | null;
  pointsDeducted: number;
}

export class ConductDeductionRepository {
  async create(
    data: CreateConductDeductionData,
    tx: Prisma.TransactionClient = prisma
  ): Promise<ConductDeduction> {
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
  async findByIncidentId(
    incidentId: number
  ): Promise<ConductDeduction | null> {
    return prisma.conductDeduction.findUnique({
      where: { incidentId },
    });
  }

  async findByStudent(studentId: number): Promise<ConductDeduction[]> {
    return prisma.conductDeduction.findMany({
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

export const conductDeductionRepository = new ConductDeductionRepository();
