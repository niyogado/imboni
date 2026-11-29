import { prisma } from '../config/database';
import type { Prisma, Sanction } from '@prisma/client';

export type SanctionWithDetails = Prisma.SanctionGetPayload<{
  include: {
    rule: {
      select: {
        id: true;
        title: true;
        category: true;
        deductionPoints: true;
        isActive: true;
      };
    };
    incident: {
      select: {
        id: true;
        title: true;
        status: true;
        date: true;
        studentId: true;
        student: {
          select: {
            id: true;
            studentNumber: true;
            firstName: true;
            lastName: true;
            conductScore: true;
          };
        };
      };
    };
    issuedBy: {
      select: {
        id: true;
        firstName: true;
        lastName: true;
        email: true;
      };
    };
  };
}>;

export interface CreateSanctionData {
  incidentId: number;
  ruleId: number;
  issuedById: number;
  title: string;
  description?: string | null;
  penaltyPoints?: number | null;
  durationDays?: number | null;
  startDate?: Date | null;
  endDate?: Date | null;
}

export interface UpdateSanctionData {
  title?: string;
  description?: string | null;
  penaltyPoints?: number | null;
  durationDays?: number | null;
  startDate?: Date | null;
  endDate?: Date | null;
  isActive?: boolean;
}

export class SanctionRepository {
  async findById(id: number): Promise<SanctionWithDetails | null> {
    return prisma.sanction.findUnique({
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

  async create(data: CreateSanctionData): Promise<Sanction> {
    return prisma.sanction.create({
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

  async update(
    id: number,
    data: UpdateSanctionData
  ): Promise<Sanction> {
    return prisma.sanction.update({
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

  async list(filters?: {
    incidentId?: number;
    ruleId?: number;
    isActive?: boolean;
  }): Promise<SanctionWithDetails[]> {
    return prisma.sanction.findMany({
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

export const sanctionRepository = new SanctionRepository();
