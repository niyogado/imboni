
import { prisma } from '../config/database';
import type { Prisma } from '@prisma/client';

export type AuditLogWithUser = Prisma.AuditLogGetPayload<{
  include: {
    user: {
      select: {
        id: true;
        email: true;
        firstName: true;
        lastName: true;
        role: {
          select: {
            name: true;
          };
        };
      };
    };
  };
}>;

export interface CreateAuditLogData {
  userId?: number | null;
  action: string;
  entityType: string;
  entityId?: number | null;
  oldValues?: Prisma.InputJsonValue;
  newValues?: Prisma.InputJsonValue;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export class AuditLogRepository {
  async create(
    data: CreateAuditLogData,
    tx: Prisma.TransactionClient = prisma
  ): Promise<Prisma.AuditLogGetPayload<{}>> {
    return tx.auditLog.create({
      data: {
        ...(data.userId != null
          ? {
              user: {
                connect: {
                  id: data.userId,
                },
              },
            }
          : {}),

        action: data.action,
        entityType: data.entityType,

        ...(data.entityId != null
          ? { entityId: data.entityId }
          : {}),

        // These are separate Prisma JSON fields.
        ...(data.oldValues !== undefined
          ? { oldValues: data.oldValues }
          : {}),

        ...(data.newValues !== undefined
          ? { newValues: data.newValues }
          : {}),

        ipAddress: data.ipAddress ?? undefined,
        userAgent: data.userAgent ?? undefined,
      },
    });
  }

  async list(filters?: {
    userId?: number;
    action?: string;
    entityType?: string;
    limit?: number;
  }): Promise<AuditLogWithUser[]> {
    return prisma.auditLog.findMany({
      where: {
        ...(filters?.userId !== undefined && {
          userId: filters.userId,
        }),

        ...(filters?.action && {
          action: filters.action,
        }),

        ...(filters?.entityType && {
          entityType: filters.entityType,
        }),
      },

      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            role: {
              select: {
                name: true,
              },
            },
          },
        },
      },

      orderBy: {
        createdAt: 'desc',
      },

      take: filters?.limit ?? 100,
    });
  }
}

export const auditLogRepository = new AuditLogRepository();
