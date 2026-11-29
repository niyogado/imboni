"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.auditLogRepository = exports.AuditLogRepository = void 0;
const database_1 = require("../config/database");
class AuditLogRepository {
    async create(data, tx = database_1.prisma) {
        const details = {
            ...(data.oldValues !== undefined
                ? { oldValues: data.oldValues }
                : {}),
            ...(data.newValues !== undefined
                ? { newValues: data.newValues }
                : {}),
        };
        return tx.auditLog.create({
            data: {
                ...(data.userId !== undefined
                    ? { userId: data.userId }
                    : {}),
                action: data.action,
                entityType: data.entityType,
                ...(data.entityId !== undefined
                    ? { entityId: data.entityId }
                    : {}),
                ...(Object.keys(details).length > 0
                    ? { details }
                    : {}),
                ipAddress: data.ipAddress,
                userAgent: data.userAgent,
            },
        });
    }
    async list(filters) {
        return database_1.prisma.auditLog.findMany({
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
exports.AuditLogRepository = AuditLogRepository;
exports.auditLogRepository = new AuditLogRepository();
//# sourceMappingURL=auditLog.repository.js.map