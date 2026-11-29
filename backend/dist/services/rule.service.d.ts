import { type RuleWithDetails, type CreateRuleData, type UpdateRuleData } from '../repositories/rule.repository';
export declare class RuleService {
    create(data: CreateRuleData, actorId: number): Promise<RuleWithDetails>;
    getById(id: number): Promise<RuleWithDetails | null>;
    list(filters?: {
        category?: string;
        isActive?: boolean;
    }): Promise<RuleWithDetails[]>;
    update(id: number, data: UpdateRuleData, actorId: number): Promise<RuleWithDetails>;
    setActive(id: number, isActive: boolean, actorId: number): Promise<RuleWithDetails>;
}
export declare const ruleService: RuleService;
//# sourceMappingURL=rule.service.d.ts.map