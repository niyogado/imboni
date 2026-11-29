
import { Request, Response, NextFunction } from 'express';
import { permissionRequestService } from '../services/permissionRequest.service';
import { AuthRequest } from '../types';

export class PermissionRequestController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as unknown as AuthRequest;
      const {
        studentId,
        permissionType,
        reason,
        destination,
        departureDate,
        returnDate,
      } = req.body;

      const actorId = authReq.user?.id;

      if (!actorId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHENTICATED',
            message: 'Authentication required',
          },
        });
        return;
      }

      if (!studentId || !permissionType || !reason || !departureDate || !returnDate) {
        res.status(422).json({
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Student, permission type, reason, departure date and return date are required',
          },
        });
        return;
      }

      // The authenticated staff member is always the grantor.
      const permission = await permissionRequestService.create(
        {
          studentId: Number(studentId),
          permissionType,
          reason,
          destination,
          departureDate,
          returnDate,
          grantedById: actorId,
        },
        actorId
      );

      res.status(201).json({
        data: permission,
        meta: { action: 'createStudentPermission' },
      });
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({
          error: { code: 'INVALID_ID', message: 'Invalid permission ID' },
        });
        return;
      }

      const permission = await permissionRequestService.getById(id);

      if (!permission) {
        res.status(404).json({
          error: {
            code: 'STUDENT_PERMISSION_NOT_FOUND',
            message: 'Student permission not found',
          },
        });
        return;
      }

      res.json({
        data: permission,
        meta: { action: 'getStudentPermission' },
      });
    } catch (err) {
      next(err);
    }
  }

  async listActive(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const permissions = await permissionRequestService.list({
        status: 'ACTIVE',
      });

      res.json({
        data: permissions,
        meta: { action: 'listActivePermissions' },
      });
    } catch (err) {
      next(err);
    }
  }

  async listCancelled(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const permissions = await permissionRequestService.list({
        status: 'CANCELLED',
      });

      res.json({
        data: permissions,
        meta: { action: 'listCancelledPermissions' },
      });
    } catch (err) {
      next(err);
    }
  }

  async listByStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const status = String(req.params.status).toUpperCase();

      if (!['ACTIVE', 'CANCELLED'].includes(status)) {
        res.status(400).json({
          error: {
            code: 'INVALID_STATUS',
            message: 'Status must be ACTIVE or CANCELLED',
          },
        });
        return;
      }

      const permissions = await permissionRequestService.list({ status });

      res.json({
        data: permissions,
        meta: { action: 'listPermissionsByStatus' },
      });
    } catch (err) {
      next(err);
    }
  }

  async listForParent(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const studentId = Number(req.params.studentId);
      const parentId = Number(req.query.parentId);

      if (!Number.isInteger(studentId) || studentId <= 0 || !Number.isInteger(parentId) || parentId <= 0) {
        res.status(422).json({
          error: {
            code: 'INVALID_PARAMS',
            message: 'Valid studentId and parentId are required',
          },
        });
        return;
      }

      const permissions = await permissionRequestService.listForParent(
        studentId,
        parentId
      );

      res.json({
        data: permissions,
        meta: { action: 'listStudentPermissionsForParent' },
      });
    } catch (err) {
      next(err);
    }
  }

  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, studentId } = req.query;

      const permissions = await permissionRequestService.list({
        status: status ? String(status) : undefined,
        studentId: studentId ? Number(studentId) : undefined,
      });

      res.json({
        data: permissions,
        meta: { action: 'listStudentPermissions' },
      });
    } catch (err) {
      next(err);
    }
  }

  async cancel(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authReq = req as unknown as AuthRequest;
      const id = Number(req.params.id);
      const actorId = authReq.user?.id;

      if (!actorId) {
        res.status(401).json({
          error: {
            code: 'UNAUTHENTICATED',
            message: 'Authentication required',
          },
        });
        return;
      }

      if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({
          error: { code: 'INVALID_ID', message: 'Invalid permission ID' },
        });
        return;
      }

      const permission = await permissionRequestService.cancel(id, actorId);

      res.json({
        data: permission,
        meta: { action: 'cancelStudentPermission' },
      });
    } catch (err) {
      next(err);
    }
  }
}

export const permissionRequestController = new PermissionRequestController();
