
import { prisma } from '../config/database';
import type {
  Prisma,
  StudentPermission,
  PermissionStatus,
  PermissionType,
} from '@prisma/client';

export type StudentPermissionWithDetails =
  Prisma.StudentPermissionGetPayload<{
    include: {
      student: {
        select: {
          id: true;
          studentNumber: true;
          firstName: true;
          lastName: true;
        };
      };
      grantedBy: {
        select: {
          id: true;
          firstName: true;
          lastName: true;
          role: {
            select: {
              name: true;
            };
          };
        };
      };
    };
  }>;

export class StudentPermissionRepository {
  private readonly detailsInclude = {
    student: {
      select: {
        id: true,
        studentNumber: true,
        firstName: true,
        lastName: true,
      },
    },
    grantedBy: {
      select: {
        id: true,
        firstName: true,
        lastName: true,
        role: {
          select: {
            name: true,
          },
        },
      },
    },
  } satisfies Prisma.StudentPermissionInclude;

  async findById(
    id: number
  ): Promise<StudentPermissionWithDetails | null> {
    return prisma.studentPermission.findUnique({
      where: { id },
      include: this.detailsInclude,
    });
  }

  async findByStudent(
    studentId: number
  ): Promise<StudentPermissionWithDetails[]> {
    return prisma.studentPermission.findMany({
      where: { studentId },
      include: this.detailsInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByStatus(
    status: PermissionStatus
  ): Promise<StudentPermissionWithDetails[]> {
    return prisma.studentPermission.findMany({
      where: { status },
      include: this.detailsInclude,
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(data: {
    studentId: number;
    permissionType: PermissionType;
    reason?: string;
    destination?: string;
    grantedById: number;
    departureDate?: Date;
    returnDate?: Date;
    status?: PermissionStatus;
  }): Promise<StudentPermission> {
    return prisma.studentPermission.create({
      data: {
        studentId: data.studentId,
        permissionType: data.permissionType,
        reason: data.reason,
        destination: data.destination,
        grantedById: data.grantedById,
        departureDate: data.departureDate,
        returnDate: data.returnDate,
        status: data.status ?? 'ACTIVE',
      },
    });
  }

  async updateStatus(
    id: number,
    status: PermissionStatus
  ): Promise<StudentPermission> {
    return prisma.studentPermission.update({
      where: { id },
      data: { status },
    });
  }

  async cancel(
    id: number,
    cancellationReason?: string
  ): Promise<StudentPermission> {
    return prisma.studentPermission.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        cancellationReason,
        cancelledAt: new Date(),
      },
    });
  }

  async list(filters?: {
    status?: PermissionStatus;
    studentId?: number;
  }): Promise<StudentPermissionWithDetails[]> {
    return prisma.studentPermission.findMany({
      where: {
        ...(filters?.status !== undefined && {
          status: filters.status,
        }),
        ...(filters?.studentId !== undefined && {
          studentId: filters.studentId,
        }),
      },
      include: this.detailsInclude,
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const studentPermissionRepository =
  new StudentPermissionRepository();
