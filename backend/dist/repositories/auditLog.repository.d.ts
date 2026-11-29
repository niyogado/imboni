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
export declare class AuditLogRepository {
    create(data: {
        userId?: number;
        action: string;
        entityType: string;
        entityId?: number;
        oldValues?: Prisma.InputJsonValue;
        newValues?: Prisma.InputJsonValue;
        ipAddress?: string;
        userAgent?: string;
    }, tx?: Prisma.TransactionClient): Promise<Prisma.AuditLogGetPayload<{}>>;
    list(filters?: {
        userId?: number;
        action?: string;
        entityType?: string;
        limit?: number;
    }): Promise<AuditLogWithUser[]>;
}
export declare const auditLogRepository: AuditLogRepository;
//# sourceMappingURL=auditLog.repository.d.ts.map