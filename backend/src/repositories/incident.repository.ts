
import { prisma } from '../config/database';
import type {
  Prisma,
  Incident,
  IncidentVersion,
  IncidentStatus,
} from '@prisma/client';

export type IncidentWithDetails = Prisma.IncidentGetPayload<{
  include: {
    student: {
      select: {
        id: true;
        studentNumber: true;
        firstName: true;
        lastName: true;
        conductScore: true;
      };
    };
    rule: {
      select: {
        id: true;
        title: true;
        category: true;
        deductionPoints: true;
        isActive: true;
      };
    };
    responsibleStaff: {
      select: {
        id: true;
        firstName: true;
        lastName: true;
        email: true;
      };
    };
    reviewedBy: {
      select: {
        id: true;
        firstName: true;
        lastName: true;
      };
    };
  };
}>;

export class IncidentRepository {
  async findById(id: number): Promise<IncidentWithDetails | null> {
    return prisma.incident.findUnique({
      where: { id },
      include: {
        student: {
          select: {
            id: true,
            studentNumber: true,
            firstName: true,
            lastName: true,
            conductScore: true,
          },
        },
        rule: {
          select: {
            id: true,
            title: true,
            category: true,
            deductionPoints: true,
            isActive: true,
          },
        },
        responsibleStaff: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        reviewedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async findByStudent(
    studentId: number,
    filters?: { status?: string }
  ): Promise<IncidentWithDetails[]> {
    return prisma.incident.findMany({
      where: {
        studentId,
        ...(filters?.status !== undefined && {
          status: filters.status as IncidentStatus,
        }),
      },
      include: {
        student: {
          select: {
            id: true,
            studentNumber: true,
            firstName: true,
            lastName: true,
            conductScore: true,
          },
        },
        rule: {
          select: {
            id: true,
            title: true,
            category: true,
            deductionPoints: true,
            isActive: true,
          },
        },
        responsibleStaff: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        reviewedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { date: 'desc' },
    });
  }

  async create(data: {
    studentId: number;
    title: string;
    description: string;
    category: string;
    date: Date;
    responsibleStaffId: number;
    status: string;
  }): Promise<Incident> {
    return prisma.incident.create({
      data: {
        studentId: data.studentId,
        title: data.title,
        description: data.description,
        category: data.category,
        date: data.date,
        responsibleStaffId: data.responsibleStaffId,
        status: data.status as IncidentStatus,
      },
    });
  }

  async update(
    id: number,
    data: Partial<{
      title: string;
      description: string;
      category: string;
      date: Date;
      status: IncidentStatus;
      decisionReason: string;
    }>
  ): Promise<Incident> {
    const updateData = {
      ...data,
      ...(data.status !== undefined && { status: data.status }),
    } as Prisma.IncidentUpdateInput;

    return prisma.incident.update({
      where: { id },
      data: updateData,
    });
  }

  async approve(
    incidentId: number,
    reviewedById: number,
    decisionReason?: string,
    tx: Prisma.TransactionClient = prisma
  ): Promise<Incident> {
    return tx.incident.update({
      where: { id: incidentId },
      data: {
        status: 'APPROVED',
        reviewedById,
        reviewedAt: new Date(),
        decisionReason,
      },
    });
  }

  async reject(
    incidentId: number,
    reviewedById: number,
    decisionReason?: string
  ): Promise<Incident> {
    return prisma.incident.update({
      where: { id: incidentId },
      data: {
        status: 'REJECTED',
        reviewedById,
        reviewedAt: new Date(),
        decisionReason,
      },
    });
  }

  async createVersion(data: {
    incidentId: number;
    title: string;
    description: string;
    category: string;
    date: Date;
    status: string;
    reviewedById?: number;
    reviewedAt?: Date;
    decisionReason?: string;
    changeReason?: string;
  }): Promise<IncidentVersion> {
    return prisma.incidentVersion.create({
      data: {
        incidentId: data.incidentId,
        title: data.title,
        description: data.description,
        category: data.category,
        date: data.date,
        status: data.status as IncidentStatus,
        reviewedById: data.reviewedById,
        reviewedAt: data.reviewedAt,
        decisionReason: data.decisionReason,
        changeReason: data.changeReason,
      },
    });
  }

  async incrementVersion(incidentId: number): Promise<void> {
    await prisma.incident.update({
      where: { id: incidentId },
      data: {
        version: { increment: 1 },
      },
    });
  }

  async list(filters?: {
    status?: string;
    studentId?: number;
    category?: string;
  }): Promise<IncidentWithDetails[]> {
    return prisma.incident.findMany({
      where: {
        ...(filters?.status !== undefined && {
          status: filters.status as IncidentStatus,
        }),
        ...(filters?.studentId !== undefined && {
          studentId: filters.studentId,
        }),
        ...(filters?.category !== undefined && {
          category: filters.category,
        }),
      },
      include: {
        student: {
          select: {
            id: true,
            studentNumber: true,
            firstName: true,
            lastName: true,
            conductScore: true,
          },
        },
        rule: {
          select: {
            id: true,
            title: true,
            category: true,
            deductionPoints: true,
            isActive: true,
          },
        },
        responsibleStaff: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        reviewedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const incidentRepository = new IncidentRepository();
