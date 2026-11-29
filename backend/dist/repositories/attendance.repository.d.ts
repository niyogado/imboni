import type { Prisma, AttendanceStatus } from '@prisma/client';
export type Attendance = Prisma.AttendanceGetPayload<{}>;
export declare class AttendanceRepository {
    findById(id: number): Promise<Attendance | null>;
    findByStudentAndDate(studentId: number, date: Date): Promise<Attendance | null>;
    findByClassAndDate(classId: number, date: Date): Promise<Attendance[]>;
    findByStudent(studentId: number, filters?: {
        startDate?: Date;
        endDate?: Date;
    }): Promise<Attendance[]>;
    create(data: {
        studentId: number;
        classId: number | null;
        attendanceDate: Date;
        status: AttendanceStatus;
        recordedById: number;
        remarks?: string;
    }): Promise<Attendance>;
    update(id: number, data: {
        status?: AttendanceStatus;
        remarks?: string | null;
    }): Promise<Attendance>;
    delete(id: number): Promise<void>;
    getSummary(filters?: {
        startDate?: Date;
        endDate?: Date;
        classId?: number;
    }): Promise<{
        total: number;
        present: number;
        absent: number;
        late: number;
        excused: number;
    }>;
}
export declare const attendanceRepository: AttendanceRepository;
//# sourceMappingURL=attendance.repository.d.ts.map