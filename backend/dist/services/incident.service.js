"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.incidentService = exports.IncidentService = void 0;
const incident_repository_1 = require("../repositories/incident.repository");
const student_repository_1 = require("../repositories/student.repository");
const conductDeduction_repository_1 = require("../repositories/conductDeduction.repository");
const auditLog_repository_1 = require("../repositories/auditLog.repository");
const database_1 = require("../config/database");
class IncidentService {
    async create(data, actorId) {
        const student = await student_repository_1.studentRepository.findById(data.studentId);
        if (!student) {
            const err = new Error('Student not found');
            err.statusCode = 404;
            err.code = 'STUDENT_NOT_FOUND';
            throw err;
        }
        const incident = await incident_repository_1.incidentRepository.create({
            studentId: data.studentId,
            title: data.title,
            description: data.description,
            category: data.category,
            date: data.date,
            responsibleStaffId: data.responsibleStaffId,
            status: data.status,
        });
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'CREATE_INCIDENT',
            entityType: 'Incident',
            entityId: incident.id,
            newValues: { studentId: data.studentId, title: data.title, category: data.category, status: data.status },
        });
        return incident_repository_1.incidentRepository.findById(incident.id);
    }
    async getById(id) {
        return incident_repository_1.incidentRepository.findById(id);
    }
    async listForParent(studentId, parentId) {
        // Parent can only see approved incidents of linked children
        await parentStudentLinkService.verifyParentCanAccessStudent(parentId, studentId);
        const incidents = await incident_repository_1.incidentRepository.findByStudent(studentId, {
            status: 'APPROVED',
        });
        return incidents;
    }
    async listForStaff(filters) {
        return incident_repository_1.incidentRepository.list(filters);
    }
    async review(incidentId, actorId) {
        const existing = await incident_repository_1.incidentRepository.findById(incidentId);
        if (!existing) {
            const err = new Error('Incident not found');
            err.statusCode = 404;
            err.code = 'INCIDENT_NOT_FOUND';
            throw err;
        }
        if (existing.status !== 'RECORDED') {
            const err = new Error('Only recorded incidents can be reviewed');
            err.statusCode = 400;
            err.code = 'INVALID_STATUS_TRANSITION';
            throw err;
        }
        await incident_repository_1.incidentRepository.update(incidentId, { status: 'REVIEWED' });
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'REVIEW_INCIDENT',
            entityType: 'Incident',
            entityId: incidentId,
            oldValues: { status: existing.status },
            newValues: { status: 'REVIEWED' },
        });
        return incident_repository_1.incidentRepository.findById(incidentId);
    }
    async approve(incidentId, actorId, decisionReason) {
        const existing = await incident_repository_1.incidentRepository.findById(incidentId);
        if (!existing) {
            const err = new Error('Incident not found');
            err.statusCode = 404;
            err.code = 'INCIDENT_NOT_FOUND';
            throw err;
        }
        if (existing.status === 'REJECTED') {
            const err = new Error('A rejected incident cannot be approved');
            err.statusCode = 400;
            err.code = 'CANNOT_APPROVE_REJECTED';
            throw err;
        }
        // Idempotent: an incident already approved must not deduct conduct marks twice.
        const alreadyDeducted = await conductDeduction_repository_1.conductDeductionRepository.findByIncidentId(incidentId);
        if (existing.status === 'APPROVED') {
            if (alreadyDeducted) {
                return existing;
            }
            // Backfill: approved before conduct deductions existed, deduction not yet recorded.
            await this.applyConductDeduction(existing, actorId);
            const reapproved = await incident_repository_1.incidentRepository.findById(incidentId);
            if (!reapproved) {
                throw new Error('Incident could not be retrieved after approval');
            }
            return reapproved;
        }
        // Approve and deduct conduct marks atomically; each incident deducts only once.
        await database_1.prisma.$transaction(async (tx) => {
            await incident_repository_1.incidentRepository.approve(incidentId, actorId, decisionReason, tx);
            await this.applyConductDeduction(existing, actorId, tx);
        });
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'APPROVE_INCIDENT',
            entityType: 'Incident',
            entityId: incidentId,
            oldValues: { status: existing.status },
            newValues: { status: 'APPROVED', decisionReason },
        });
        const approved = await incident_repository_1.incidentRepository.findById(incidentId);
        if (!approved) {
            throw new Error('Incident could not be retrieved after approval');
        }
        return approved;
    }
    /**
     * Deducts the linked rule's conduct points from the student's conduct score
     * (starting score 40/40, floored at 0) and records the deduction so it is
     * applied exactly once per incident.
     */
    async applyConductDeduction(existing, actorId, tx = database_1.prisma) {
        const rule = existing.rule;
        const pointsDeducted = rule?.deductionPoints ?? 0;
        if (!pointsDeducted || pointsDeducted <= 0) {
            return;
        }
        const student = existing.student;
        const currentScore = student?.conductScore ?? 40;
        const newScore = Math.max(0, currentScore - pointsDeducted);
        await student_repository_1.studentRepository.updateConductScore(student.id, newScore, tx);
        const deduction = await conductDeduction_repository_1.conductDeductionRepository.create({
            studentId: student.id,
            incidentId: existing.id,
            ruleId: rule?.id ?? null,
            pointsDeducted,
        }, tx);
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'CONDUCT_DEDUCTION',
            entityType: 'ConductDeduction',
            entityId: deduction.id,
            newValues: {
                studentId: student.id,
                incidentId: existing.id,
                ruleId: rule?.id ?? null,
                pointsDeducted,
                previousScore: currentScore,
                newScore,
            },
        }, tx);
    }
    async reject(incidentId, actorId, decisionReason) {
        const existing = await incident_repository_1.incidentRepository.findById(incidentId);
        if (!existing) {
            const err = new Error('Incident not found');
            err.statusCode = 404;
            err.code = 'INCIDENT_NOT_FOUND';
            throw err;
        }
        const updated = await incident_repository_1.incidentRepository.reject(incidentId, actorId, decisionReason);
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'REJECT_INCIDENT',
            entityType: 'Incident',
            entityId: incidentId,
            oldValues: { status: existing.status },
            newValues: { status: 'REJECTED', decisionReason },
        });
        return incident_repository_1.incidentRepository.findById(incidentId);
    }
}
exports.IncidentService = IncidentService;
exports.incidentService = new IncidentService();
//# sourceMappingURL=incident.service.js.map