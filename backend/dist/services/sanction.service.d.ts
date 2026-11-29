import { type SanctionWithDetails, type CreateSanctionData, type UpdateSanctionData } from '../repositories/sanction.repository';
export declare class SanctionService {
    create(data: CreateSanctionData, actorId: number): Promise<SanctionWithDetails>;
    getById(id: number): Promise<SanctionWithDetails | null>;
    list(filters?: {
        incidentId?: number;
        ruleId?: number;
        isActive?: boolean;
    }): Promise<SanctionWithDetails[]>;
    update(id: number, data: UpdateSanctionData, actorId: number): Promise<SanctionWithDetails>;
    setActive(id: number, isActive: boolean, actorId: number): Promise<SanctionWithDetails>;
}
export declare const sanctionService: SanctionService;
//# sourceMappingURL=sanction.service.d.ts.map