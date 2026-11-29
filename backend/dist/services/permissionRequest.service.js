"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.permissionRequestService = exports.PermissionRequestService = void 0;
const permissionRequest_repository_1 = require("../repositories/permissionRequest.repository");
const student_repository_1 = require("../repositories/student.repository");
const auditLog_repository_1 = require("../repositories/auditLog.repository");
class PermissionRequestService {
    async create(data, actorId) {
        // Validate: end date must not precede start date
        if (data.returnDate && data.departureDate && data.returnDate < data.departureDate) {
            const err = new Error('Return date must not precede departure date');
            err.statusCode = 422;
            err.code = 'INVALID_DATE_RANGE';
            throw err;
        }
        const student = await student_repository_1.studentRepository.findById(data.studentId);
        if (!student) {
            const err = new Error('Student not found');
            err.statusCode = 404;
            err.code = 'STUDENT_NOT_FOUND';
            throw err;
        }
        // Determine status based on permission type
        // HEADMASTER grants general permissions (ACTIVE immediately)
        // DISCIPLINE_STAFF grants medical permissions (requires approval - but we're making ACTIVE by default for simplicity)
        const status = 'ACTIVE';
        const request = await permissionRequest_repository_1.studentPermissionRepository.create({
            studentId: data.studentId,
            permissionType: data.permissionType,
            reason: data.reason,
            destination: data.destination,
            grantedById: data.grantedById,
            departureDate: data.departureDate,
            returnDate: data.returnDate,
            status,
        });
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'CREATE_STUDENT_PERMISSION',
            entityType: 'StudentPermission',
            entityId: request.id,
            newValues: { studentId: data.studentId, permissionType: data.permissionType, status },
        });
        return permissionRequest_repository_1.studentPermissionRepository.findById(request.id);
    }
    async getById(id) {
        return permissionRequest_repository_1.studentPermissionRepository.findById(id);
    }
    async listPending() {
        return permissionRequest_repository_1.studentPermissionRepository.findByStatus('ACTIVE');
    }
    async list(filters) {
        return permissionRequest_repository_1.studentPermissionRepository.list(filters);
    }
    async approve(id, actorId, decisionReason) {
        const existing = await permissionRequest_repository_1.studentPermissionRepository.findById(id);
        if (!existing) {
            const err = new Error('Student permission not found');
            err.statusCode = 404;
            err.code = 'STUDENT_PERMISSION_NOT_FOUND';
            throw err;
        }
        // In the new system, permissions are granted directly, so we just update the status
        const updated = await permissionRequest_repository_1.studentPermissionRepository.updateStatus(id, 'ACTIVE', decisionReason);
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'APPROVE_STUDENT_PERMISSION',
            entityType: 'StudentPermission',
            entityId: id,
            oldValues: { status: existing.status },
            newValues: { status: 'ACTIVE', decisionReason },
        });
        return permissionRequest_repository_1.studentPermissionRepository.findById(id);
    }
    async reject(id, actorId, decisionReason) {
        const existing = await permissionRequest_repository_1.studentPermissionRepository.findById(id);
        if (!existing) {
            const err = new Error('Student permission not found');
            err.statusCode = 404;
            err.code = 'STUDENT_PERMISSION_NOT_FOUND';
            throw err;
        }
        // In the new system, we can cancel a permission
        const updated = await permissionRequest_repository_1.studentPermissionRepository.cancel(id, decisionReason);
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'CANCEL_STUDENT_PERMISSION',
            entityType: 'StudentPermission',
            entityId: id,
            oldValues: { status: existing.status },
            newValues: { status: 'CANCELLED', cancellationReason: decisionReason },
        });
        return permissionRequest_repository_1.studentPermissionRepository.findById(id);
    }
    async cancel(id, actorId, decisionReason) {
        const existing = await permissionRequest_repository_1.studentPermissionRepository.findById(id);
        if (!existing) {
            const err = new Error('Student permission not found');
            err.statusCode = 404;
            err.code = 'STUDENT_PERMISSION_NOT_FOUND';
            throw err;
        }
        const updated = await permissionRequest_repository_1.studentPermissionRepository.cancel(id, decisionReason);
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'CANCEL_STUDENT_PERMISSION',
            entityType: 'StudentPermission',
            entityId: id,
            oldValues: { status: existing.status },
            newValues: { status: 'CANCELLED', cancellationReason: decisionReason },
        });
        return permissionRequest_repository_1.studentPermissionRepository.findById(id);
    }
}
exports.PermissionRequestService = PermissionRequestService;
exports.permissionRequestService = new PermissionRequestService();
//# sourceMappingURL=permissionRequest.service.js.map