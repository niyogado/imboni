export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
export interface AttendanceData {
    studentId: number;
    classId: number | null;
    attendanceDate: Date;
    status: AttendanceStatus;
    recordedById?: number;
    remarks?: string;
}
export interface AttendanceWithDetails {
    id: number;
    studentId: number;
    classId: number | null;
    attendanceDate: Date;
    status: AttendanceStatus;
    recordedById: number;
    remarks?: string;
    createdAt: Date;
    updatedAt: Date;
    student: {
        id: number;
        studentNumber: string;
        firstName: string;
        lastName: string;
    };
    class?: {
        id: number;
        name: string;
        level?: string;
    } | null;
    recordedBy?: {
        id: number;
        firstName: string;
        lastName: string;
        email: string;
    } | null;
    excused: boolean;
    approvalInfo?: {
        id: number;
        reason: string;
        startDate: Date;
        expectedReturnDate: Date;
    };
}
export declare class AttendanceService {
    /**
     * Record attendance for one student.
     *
     * The authenticated actor is the person who records attendance.
     * An approved permission covering the date prevents an ordinary
     * ABSENT record from being saved as an unexcused absence.
     */
    recordAttendance(data: AttendanceData, actorId: number): Promise<AttendanceWithDetails>;
    /**
     * Retrieve attendance history for a student.
     *
     * IMPORTANT: This method currently performs parent-child verification.
     * It should only be called through a parent-authorized route until
     * separate teacher and administrator access checks are implemented.
     */
    getStudentAttendanceHistory(studentId: number, parentId: number, filters?: {
        startDate?: Date;
        endDate?: Date;
    }): Promise<{
        attendance: any[];
        excusedCount: number;
        totalCount: number;
    }>;
    /**
     * Retrieve attendance records for a class on a given date.
     *
     * totalStudents currently represents the number of students with
     * attendance records, not the complete class roster.
     * A class-student repository query is needed for the true roster count.
     */
    getClassAttendance(classId: number, date: Date, _actorId: number): Promise<{
        attendance: any[];
        totalStudents: number;
        presentCount: number;
    }>;
}
export declare const attendanceService: AttendanceService;
//# sourceMappingURL=attendance.service.d.ts.map