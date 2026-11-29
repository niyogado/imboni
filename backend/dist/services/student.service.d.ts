import { type StudentWithDetails, type CreateStudentData, type UpdateStudentData } from '../repositories/student.repository';
export declare class StudentService {
    create(data: CreateStudentData, actorId: number): Promise<StudentWithDetails>;
    getById(id: number): Promise<StudentWithDetails | null>;
    list(filters?: {
        classId?: number;
        isActive?: boolean;
    }): Promise<StudentWithDetails[]>;
    update(id: number, data: UpdateStudentData, actorId: number): Promise<StudentWithDetails>;
}
export declare const studentService: StudentService;
//# sourceMappingURL=student.service.d.ts.map