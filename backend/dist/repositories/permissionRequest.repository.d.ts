import type { Prisma, StudentPermission, PermissionStatus, PermissionType } from '@prisma/client';
export type StudentPermissionWithDetails = Prisma.StudentPermissionGetPayload<{
    include: {
        student: {
            select: {
                id: true;
                studentNumber: true;
                firstName: true;
                lastName: true;
            };
        };
        grantedBy: {
            select: {
                id: true;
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
export declare class StudentPermissionRepository {
    private readonly detailsInclude;
    findById(id: number): Promise<StudentPermissionWithDetails | null>;
    findByStudent(studentId: number): Promise<StudentPermissionWithDetails[]>;
    findByStatus(status: PermissionStatus): Promise<StudentPermissionWithDetails[]>;
    create(data: {
        studentId: number;
        permissionType: PermissionType;
        reason?: string;
        destination?: string;
        grantedById: number;
        departureDate?: Date;
        returnDate?: Date;
        status?: PermissionStatus;
    }): Promise<StudentPermission>;
    updateStatus(id: number, status: PermissionStatus): Promise<StudentPermission>;
    cancel(id: number, cancellationReason?: string): Promise<StudentPermission>;
    list(filters?: {
        status?: PermissionStatus;
        studentId?: number;
    }): Promise<StudentPermissionWithDetails[]>;
}
export declare const studentPermissionRepository: StudentPermissionRepository;
//# sourceMappingURL=permissionRequest.repository.d.ts.map