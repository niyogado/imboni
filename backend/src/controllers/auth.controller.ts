
import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { AuthRequest } from '../types';

export class AuthController {
  // Public registration
  async register(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const {
        email,
        phone,
        password,
        firstName,
        lastName,
        roleName,
      } = req.body;

      const { user } = await authService.register({
        email,
        phone,
        password,
        firstName,
        lastName,
        roleName: roleName ?? req.body.role,
      });

      res.status(201).json({
        data: {
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role.name,
            isActive: user.isActive,
          },
          status: 'PENDING_APPROVAL',
        },
        meta: {
          action: 'register',
        },
      });
    } catch (err) {
      next(err);
    }
  }

  // Login
  async login(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const { email, password } = req.body;

      const { user, token } = await authService.login({
        email,
        password,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });

      res.json({
        data: {
          user: {
            id: user.id,
            email: user.email,
            role: user.role.name,
          },
          token,
        },
        meta: { action: 'login' },
      });
    } catch (err) {
      next(err);
    }
  }

  // Get authenticated user profile
  async getProfile(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const authReq = req as unknown as AuthRequest;

      if (!authReq.user) {
        res.status(401).json({
          error: {
            code: 'UNAUTHENTICATED',
            message: 'Authentication required',
          },
        });
        return;
      }

      const user = await authService.getProfile(authReq.user.id);

      if (!user) {
        res.status(404).json({
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found',
          },
        });
        return;
      }

      res.json({
        data: {
          user: {
            id: user.id,
            email: user.email,
            role: user.role.name,
            firstName: user.firstName,
            lastName: user.lastName,
          },
        },
        meta: { action: 'getProfile' },
      });
    } catch (err) {
      next(err);
    }
  }

  // Approve registration
  async approveRegistration(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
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
          error: {
            code: 'INVALID_REGISTRATION_ID',
            message: 'Invalid registration ID',
          },
        });
        return;
      }

      const actor = await authService.getProfile(actorId);

      if (!actor || actor.role.name !== 'ADMINISTRATOR') {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'Only administrators can approve registrations',
          },
        });
        return;
      }

      const updated = await authService.approveRegistration(id, actorId);

      res.json({
        data: updated,
        meta: { action: 'approveRegistration' },
      });
    } catch (err) {
      next(err);
    }
  }

  // Reject registration
  async rejectRegistration(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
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
          error: {
            code: 'INVALID_REGISTRATION_ID',
            message: 'Invalid registration ID',
          },
        });
        return;
      }

      const actor = await authService.getProfile(actorId);

      if (!actor || actor.role.name !== 'ADMINISTRATOR') {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'Only administrators can reject registrations',
          },
        });
        return;
      }

      const deactivated = await authService.rejectRegistration(id, actorId);

      res.json({
        data: deactivated,
        meta: { action: 'rejectRegistration' },
      });
    } catch (err) {
      next(err);
    }
  }

  // List pending registrations
  async listPendingRegistrations(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const authReq = req as unknown as AuthRequest;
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

      const actor = await authService.getProfile(actorId);

      if (!actor || actor.role.name !== 'ADMINISTRATOR') {
        res.status(403).json({
          error: {
            code: 'FORBIDDEN',
            message: 'Only administrators can view pending registrations',
          },
        });
        return;
      }

      const pendingUsers = await authService.listPendingRegistrations();

      res.json({
        data: pendingUsers,
        meta: { action: 'listPendingRegistrations' },
      });
    } catch (err) {
      next(err);
    }
  }
}

export const authController = new AuthController();
