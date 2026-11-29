import type { Prisma, Incident, IncidentVersion, IncidentStatus } from '@prisma/client';
export type IncidentWithDetails = Prisma.IncidentGetPayload<{
    include: {
        student: {
            select: {
                id: true;
                studentNumber: true;
                firstName: true;
                lastName: true;
                conductScore: true;
            };
        };
        rule: {
            select: {
                id: true;
                title: true;
                category: true;
                deductionPoints: true;
                isActive: true;
            };
        };
        responsibleStaff: {
            select: {
                id: true;
                firstName: true;
                lastName: true;
                email: true;
            };
        };
        reviewedBy: {
            select: {
                id: true;
                firstName: true;
                lastName: true;
            };
        };
    };
}>;
export declare class IncidentRepository {
    findById(id: number): Promise<IncidentWithDetails | null>;
    findByStudent(studentId: number, filters?: {
        status?: string;
    }): Promise<IncidentWithDetails[]>;
    create(data: {
        studentId: number;
        title: string;
        description: string;
        category: string;
        date: Date;
        responsibleStaffId: number;
        status: string;
    }): Promise<Incident>;
    update(id: number, data: Partial<{
        title: string;
        description: string;
        category: string;
        date: Date;
        status: IncidentStatus;
        decisionReason: string;
    }>): Promise<Incident>;
    approve(incidentId: number, reviewedById: number, decisionReason?: string, tx?: Prisma.TransactionClient): Promise<Incident>;
    reject(incidentId: number, reviewedById: number, decisionReason?: string): Promise<Incident>;
    createVersion(data: {
        incidentId: number;
        title: string;
        description: string;
        category: string;
        date: Date;
        status: string;
        reviewedById?: number;
        reviewedAt?: Date;
        decisionReason?: string;
        changeReason?: string;
    }): Promise<IncidentVersion>;
    incrementVersion(incidentId: number): Promise<void>;
    list(filters?: {
        status?: string;
        studentId?: number;
        category?: string;
    }): Promise<IncidentWithDetails[]>;
}
export declare const incidentRepository: IncidentRepository;
//# sourceMappingURL=incident.repository.d.ts.map