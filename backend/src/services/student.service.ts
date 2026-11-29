
import {
  studentRepository,
  type StudentWithDetails,
  type CreateStudentData,
  type UpdateStudentData,
} from '../repositories/student.repository';

import { auditLogRepository } from '../repositories/auditLog.repository';

export class StudentService {
  async create(
    data: CreateStudentData,
    actorId: number
  ): Promise<StudentWithDetails> {
    const existing = await studentRepository.findByStudentNumber(
      data.studentNumber
    );

    if (existing) {
      const err: any = new Error('Student number already exists');
      err.statusCode = 409;
      err.code = 'STUDENT_EXISTS';
      throw err;
    }

    const student = await studentRepository.create(data);

    const studentWithDetails = await studentRepository.findById(student.id);

    await auditLogRepository.create({
      userId: actorId,
      action: 'CREATE_STUDENT',
      entityType: 'Student',
      entityId: student.id,
      newValues: {
        studentNumber: student.studentNumber,
        firstName: student.firstName,
        lastName: student.lastName,
        parentPhoneNumber: student.parentPhoneNumber,
        parentWhatsappNumber: student.parentWhatsappNumber,
        classId: student.classId,
      },
    });

    if (!studentWithDetails) {
      throw new Error('Student created but could not be retrieved');
    }

    return studentWithDetails;
  }

  async getById(id: number): Promise<StudentWithDetails | null> {
    return studentRepository.findById(id);
  }

  async list(filters?: {
    classId?: number;
    isActive?: boolean;
  }): Promise<StudentWithDetails[]> {
    return studentRepository.list(filters);
  }

  async update(
    id: number,
    data: UpdateStudentData,
    actorId: number
  ): Promise<StudentWithDetails> {
    const existing = await studentRepository.findById(id);

    if (!existing) {
      const err: any = new Error('Student not found');
      err.statusCode = 404;
      err.code = 'STUDENT_NOT_FOUND';
      throw err;
    }

    const updated = await studentRepository.update(id, data);

    await auditLogRepository.create({
      userId: actorId,
      action: 'UPDATE_STUDENT',
      entityType: 'Student',
      entityId: id,
      oldValues: {
        firstName: existing.firstName,
        lastName: existing.lastName,
        dateOfBirth: existing.dateOfBirth?.toISOString() ?? null,
        gender: existing.gender,
        parentPhoneNumber: existing.parentPhoneNumber,
        parentWhatsappNumber: existing.parentWhatsappNumber,
        classId: existing.classId,
        isActive: existing.isActive,
      },
      newValues: {
        firstName: updated.firstName,
        lastName: updated.lastName,
        dateOfBirth: updated.dateOfBirth?.toISOString() ?? null,
        gender: updated.gender,
        parentPhoneNumber: updated.parentPhoneNumber,
        parentWhatsappNumber: updated.parentWhatsappNumber,
        classId: updated.classId,
        isActive: updated.isActive,
      },
    });

    const studentWithDetails = await studentRepository.findById(id);

    if (!studentWithDetails) {
      throw new Error('Student updated but could not be retrieved');
    }

    return studentWithDetails;
  }
}

export const studentService = new StudentService();
