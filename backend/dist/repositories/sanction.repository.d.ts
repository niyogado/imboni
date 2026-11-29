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
export declare class SanctionRepository {
    findById(id: number): Promise<SanctionWithDetails | null>;
    create(data: CreateSanctionData): Promise<Sanction>;
    update(id: number, data: UpdateSanctionData): Promise<Sanction>;
    list(filters?: {
        incidentId?: number;
        ruleId?: number;
        isActive?: boolean;
    }): Promise<SanctionWithDetails[]>;
}
export declare const sanctionRepository: SanctionRepository;
//# sourceMappingURL=sanction.repository.d.ts.map