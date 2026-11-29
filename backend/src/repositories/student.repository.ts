
import { prisma } from '../config/database';
import type { Student, Prisma } from '@prisma/client';

export interface StudentClass {
  id: number;
  name: string;
  level?: string;
}

export interface StudentWithDetails extends Student {
  class: StudentClass;
}

export interface CreateStudentData {
  studentNumber: string;
  firstName: string;
  lastName: string;
  dateOfBirth?: Date | null;
  gender?: string | null;
  admissionDate?: Date;
  isActive?: boolean;
  parentPhoneNumber?: string | null;
  parentWhatsappNumber?: string | null;
  classId: number;
}

export interface UpdateStudentData {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: Date | null;
  gender?: string | null;
  parentPhoneNumber?: string | null;
  parentWhatsappNumber?: string | null;
  classId?: number;
  isActive?: boolean;
}

export class StudentRepository {
  async findById(id: number): Promise<StudentWithDetails | null> {
    return prisma.student.findUnique({
      where: { id },
      include: {
        class: {
          select: {
            id: true,
            name: true,
            level: true,
          },
        },
      },
    });
  }

  async findByStudentNumber(
    studentNumber: string
  ): Promise<Student | null> {
    return prisma.student.findUnique({
      where: { studentNumber },
    });
  }

  async create(data: CreateStudentData): Promise<Student> {
    return prisma.student.create({
      data: {
        studentNumber: data.studentNumber,
        firstName: data.firstName,
        lastName: data.lastName,
        dateOfBirth: data.dateOfBirth ?? null,
        gender: data.gender ?? null,
        admissionDate: data.admissionDate,
        isActive: data.isActive ?? true,
        parentPhoneNumber: data.parentPhoneNumber ?? null,
        parentWhatsappNumber: data.parentWhatsappNumber ?? null,
        classId: data.classId,
      },
    });
  }

  async update(
    id: number,
    data: UpdateStudentData
  ): Promise<Student> {
    return prisma.student.update({
      where: { id },
      data: {
        ...(data.firstName !== undefined && {
          firstName: data.firstName,
        }),
        ...(data.lastName !== undefined && {
          lastName: data.lastName,
        }),
        ...(data.dateOfBirth !== undefined && {
          dateOfBirth: data.dateOfBirth,
        }),
        ...(data.gender !== undefined && {
          gender: data.gender,
        }),
        ...(data.parentPhoneNumber !== undefined && {
          parentPhoneNumber: data.parentPhoneNumber,
        }),
        ...(data.parentWhatsappNumber !== undefined && {
          parentWhatsappNumber: data.parentWhatsappNumber,
        }),
        ...(data.classId !== undefined && {
          classId: data.classId,
        }),
        ...(data.isActive !== undefined && {
          isActive: data.isActive,
        }),
      },
    });
  }

  async updateConductScore(
    id: number,
    score: number,
    tx: Prisma.TransactionClient = prisma
  ): Promise<void> {
    await tx.student.update({
      where: { id },
      data: { conductScore: score },
    });
  }

  async list(filters?: {
    classId?: number;
    isActive?: boolean;
  }): Promise<StudentWithDetails[]> {
    return prisma.student.findMany({
      where: {
        ...(filters?.classId !== undefined && {
          classId: filters.classId,
        }),
        ...(filters?.isActive !== undefined && {
          isActive: filters.isActive,
        }),
      },
      include: {
        class: {
          select: {
            id: true,
            name: true,
            level: true,
          },
        },
      },
      orderBy: {
        studentNumber: 'asc',
      },
    });
  }
}

export const studentRepository = new StudentRepository();
