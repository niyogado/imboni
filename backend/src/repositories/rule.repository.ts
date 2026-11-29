import { prisma } from '../config/database';
import type { Prisma, Rule } from '@prisma/client';

export interface RuleWithDetails extends Rule {
  createdBy: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  } | null;
}

export interface CreateRuleData {
  title: string;
  description?: string | null;
  category: string;
  deductionPoints?: number;
  isActive?: boolean;
}

export interface UpdateRuleData {
  title?: string;
  description?: string | null;
  category?: string;
  deductionPoints?: number;
  isActive?: boolean;
}

export class RuleRepository {
  async findById(id: number): Promise<RuleWithDetails | null> {
    const rule = await prisma.rule.findUnique({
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

    return { ...rule, createdBy: rule.createdBy } as RuleWithDetails;
  }

  async create(
    data: CreateRuleData & { createdById: number }
  ): Promise<Rule> {
    return prisma.rule.create({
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

  async update(
    id: number,
    data: UpdateRuleData
  ): Promise<Rule> {
    return prisma.rule.update({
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

  async list(filters?: {
    category?: string;
    isActive?: boolean;
  }): Promise<RuleWithDetails[]> {
    const rules = await prisma.rule.findMany({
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

    return rules.map((rule) => ({ ...rule, createdBy: rule.createdBy } as RuleWithDetails));
  }
}

export const ruleRepository = new RuleRepository();
