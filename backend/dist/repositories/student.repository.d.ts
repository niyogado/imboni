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
export declare class StudentRepository {
    findById(id: number): Promise<StudentWithDetails | null>;
    findByStudentNumber(studentNumber: string): Promise<Student | null>;
    create(data: CreateStudentData): Promise<Student>;
    update(id: number, data: UpdateStudentData): Promise<Student>;
    updateConductScore(id: number, score: number, tx?: Prisma.TransactionClient): Promise<void>;
    list(filters?: {
        classId?: number;
        isActive?: boolean;
    }): Promise<StudentWithDetails[]>;
}
export declare const studentRepository: StudentRepository;
//# sourceMappingURL=student.repository.d.ts.map