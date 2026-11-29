import { type StudentPermissionWithDetails } from '../repositories/permissionRequest.repository';
export declare class PermissionRequestService {
    create(data: {
        studentId: number;
        permissionType: 'GENERAL' | 'MEDICAL';
        reason?: string;
        destination?: string;
        grantedById: number;
        departureDate?: Date;
        returnDate?: Date;
    }, actorId: number): Promise<StudentPermissionWithDetails>;
    getById(id: number): Promise<StudentPermissionWithDetails | null>;
    listPending(): Promise<StudentPermissionWithDetails[]>;
    list(filters?: {
        status?: string;
        studentId?: number;
    }): Promise<StudentPermissionWithDetails[]>;
    approve(id: number, actorId: number, decisionReason?: string): Promise<StudentPermissionWithDetails>;
    reject(id: number, actorId: number, decisionReason?: string): Promise<StudentPermissionWithDetails>;
    cancel(id: number, actorId: number, decisionReason?: string): Promise<StudentPermissionWithDetails>;
}
export declare const permissionRequestService: PermissionRequestService;
//# sourceMappingURL=permissionRequest.service.d.ts.map