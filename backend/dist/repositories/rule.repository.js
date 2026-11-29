"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ruleRepository = exports.RuleRepository = void 0;
const database_1 = require("../config/database");
class RuleRepository {
    async findById(id) {
        const rule = await database_1.prisma.rule.findUnique({
            where: { id },
            include: {
                createdBy: {
                    select: {
                        id: true,
                        firstName: true,
                        lastName: true,
                        email: true,
                    },
                },
            },
        });
        if (!rule) {
            return null;
        }
        return { ...rule, createdBy: rule.createdBy };
    }
    async create(data) {
        return database_1.prisma.rule.create({
            data: {
                title: data.title,
                description: data.description ?? null,
                category: data.category,
                deductionPoints: data.deductionPoints ?? 0,
                isActive: data.isActive ?? true,
                createdBy: { connect: { id: data.createdById } },
            },
        });
    }
    async update(id, data) {
        return database_1.prisma.rule.update({
            where: { id },
            data: {
                ...(data.title !== undefined && { title: data.title }),
                ...(data.description !== undefined && { description: data.description }),
                ...(data.category !== undefined && { category: data.category }),
                ...(data.deductionPoints !== undefined && {
                    deductionPoints: data.deductionPoints,
                }),
                ...(data.isActive !== undefined && { isActive: data.isActive }),
            },
        });
    }
    async list(filters) {
        const rules = await database_1.prisma.rule.findMany({
            where: {
                ...(filters?.category !== undefined && { category: filters.category }),
                ...(filters?.isActive !== undefined && { isActive: filters.isActive }),
            },
            include: {
                createdBy: {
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
        return rules.map((rule) => ({ ...rule, createdBy: rule.createdBy }));
    }
}
exports.RuleRepository = RuleRepository;
exports.ruleRepository = new RuleRepository();
//# sourceMappingURL=rule.repository.js.map