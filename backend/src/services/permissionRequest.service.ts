import { studentPermissionRepository, type StudentPermissionWithDetails } from '../repositories/permissionRequest.repository';
import { studentRepository } from '../repositories/student.repository';
import { auditLogRepository } from '../repositories/auditLog.repository';

export class PermissionRequestService {
  async create(data: {
    studentId: number;
    permissionType: 'GENERAL' | 'MEDICAL';
    reason?: string;
    destination?: string;
    grantedById: number;
    departureDate?: Date;
    returnDate?: Date;
  }, actorId: number): Promise<StudentPermissionWithDetails> {
    // Validate: end date must not precede start date
    if (data.returnDate && data.departureDate && data.returnDate < data.departureDate) {
      const err: any = new Error('Return date must not precede departure date');
      err.statusCode = 422;
      err.code = 'INVALID_DATE_RANGE';
      throw err;
    }

    const student = await studentRepository.findById(data.studentId);
    if (!student) {
      const err: any = new Error('Student not found');
      err.statusCode = 404;
      err.code = 'STUDENT_NOT_FOUND';
      throw err;
    }

    // Determine status based on permission type
    // HEADMASTER grants general permissions (ACTIVE immediately)
    // DISCIPLINE_STAFF grants medical permissions (requires approval - but we're making ACTIVE by default for simplicity)
    const status = 'ACTIVE';

    const request = await studentPermissionRepository.create({
      studentId: data.studentId,
      permissionType: data.permissionType,
      reason: data.reason,
      destination: data.destination,
      grantedById: data.grantedById,
      departureDate: data.departureDate,
      returnDate: data.returnDate,
      status,
    });

    await auditLogRepository.create({
      userId: actorId,
      action: 'CREATE_STUDENT_PERMISSION',
      entityType: 'StudentPermission',
      entityId: request.id,
      newValues: { studentId: data.studentId, permissionType: data.permissionType, status },
    });

    return studentPermissionRepository.findById(request.id) as Promise<StudentPermissionWithDetails>;
  }

  async getById(id: number): Promise<StudentPermissionWithDetails | null> {
    return studentPermissionRepository.findById(id);
  }



  async listPending(): Promise<StudentPermissionWithDetails[]> {
    return studentPermissionRepository.findByStatus('ACTIVE');
  }

  async list(filters?: { status?: string; studentId?: number }): Promise<StudentPermissionWithDetails[]> {
    return studentPermissionRepository.list(filters);
  }

  async approve(id: number, actorId: number, decisionReason?: string): Promise<StudentPermissionWithDetails> {
    const existing = await studentPermissionRepository.findById(id);
    if (!existing) {
      const err: any = new Error('Student permission not found');
      err.statusCode = 404;
      err.code = 'STUDENT_PERMISSION_NOT_FOUND';
      throw err;
    }

    // In the new system, permissions are granted directly, so we just update the status
    const updated = await studentPermissionRepository.updateStatus(id, 'ACTIVE', decisionReason);

    await auditLogRepository.create({
      userId: actorId,
      action: 'APPROVE_STUDENT_PERMISSION',
      entityType: 'StudentPermission',
      entityId: id,
      oldValues: { status: existing.status },
      newValues: { status: 'ACTIVE', decisionReason },
    });

    return studentPermissionRepository.findById(id) as Promise<StudentPermissionWithDetails>;
  }

  async reject(id: number, actorId: number, decisionReason?: string): Promise<StudentPermissionWithDetails> {
    const existing = await studentPermissionRepository.findById(id);
    if (!existing) {
      const err: any = new Error('Student permission not found');
      err.statusCode = 404;
      err.code = 'STUDENT_PERMISSION_NOT_FOUND';
      throw err;
    }

    // In the new system, we can cancel a permission
    const updated = await studentPermissionRepository.cancel(id, decisionReason);

    await auditLogRepository.create({
      userId: actorId,
      action: 'CANCEL_STUDENT_PERMISSION',
      entityType: 'StudentPermission',
      entityId: id,
      oldValues: { status: existing.status },
      newValues: { status: 'CANCELLED', cancellationReason: decisionReason },
    });

    return studentPermissionRepository.findById(id) as Promise<StudentPermissionWithDetails>;
  }

  async cancel(id: number, actorId: number, decisionReason?: string): Promise<StudentPermissionWithDetails> {
    const existing = await studentPermissionRepository.findById(id);
    if (!existing) {
      const err: any = new Error('Student permission not found');
      err.statusCode = 404;
      err.code = 'STUDENT_PERMISSION_NOT_FOUND';
      throw err;
    }

    const updated = await studentPermissionRepository.cancel(id, decisionReason);

    await auditLogRepository.create({
      userId: actorId,
      action: 'CANCEL_STUDENT_PERMISSION',
      entityType: 'StudentPermission',
      entityId: id,
      oldValues: { status: existing.status },
      newValues: { status: 'CANCELLED', cancellationReason: decisionReason },
    });

    return studentPermissionRepository.findById(id) as Promise<StudentPermissionWithDetails>;
  }
}

export const permissionRequestService = new PermissionRequestService();