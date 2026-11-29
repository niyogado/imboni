import type { Rule } from '@prisma/client';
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
export declare class RuleRepository {
    findById(id: number): Promise<RuleWithDetails | null>;
    create(data: CreateRuleData & {
        createdById: number;
    }): Promise<Rule>;
    update(id: number, data: UpdateRuleData): Promise<Rule>;
    list(filters?: {
        category?: string;
        isActive?: boolean;
    }): Promise<RuleWithDetails[]>;
}
export declare const ruleRepository: RuleRepository;
//# sourceMappingURL=rule.repository.d.ts.map