import type { Prisma, ConductDeduction } from '@prisma/client';
export interface CreateConductDeductionData {
    studentId: number;
    incidentId: number;
    ruleId?: number | null;
    pointsDeducted: number;
}
export declare class ConductDeductionRepository {
    create(data: CreateConductDeductionData, tx?: Prisma.TransactionClient): Promise<ConductDeduction>;
    /** Returns the deduction recorded for an incident, if any (idempotency key). */
    findByIncidentId(incidentId: number): Promise<ConductDeduction | null>;
    findByStudent(studentId: number): Promise<ConductDeduction[]>;
}
export declare const conductDeductionRepository: ConductDeductionRepository;
//# sourceMappingURL=conductDeduction.repository.d.ts.map