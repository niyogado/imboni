import { Request, Response, NextFunction } from 'express';
import { sanctionService } from '../services/sanction.service';
import { AuthRequest } from '../types';

export class SanctionController {
  async create(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void | Response> {
    try {
      const authReq = req as unknown as AuthRequest;
      const {
        incidentId,
        ruleId,
        title,
        description,
        penaltyPoints,
        durationDays,
        startDate,
        endDate,
      } = req.body;
      const actorId = authReq.user?.id;

      if (!actorId) {
        return res.status(401).json({
          error: {
            code: 'UNAUTHENTICATED',
            message: 'Authentication required',
          },
        });
      }

      const sanction = await sanctionService.create(
        {
          incidentId: Number(incidentId),
          ruleId: Number(ruleId),
          issuedById: actorId,
          title,
          description,
          penaltyPoints,
          durationDays,
          startDate: startDate ? new Date(startDate) : undefined,
          endDate: endDate ? new Date(endDate) : undefined,
        },
        actorId
      );

      return res.status(201).json({
        data: sanction,
        meta: { action: 'createSanction' },
      });
    } catch (err) {
      next(err);
    }
  }

  async getById(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void | Response> {
    try {
      const id = parseInt(req.params.id, 10);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          error: {
            code: 'INVALID_SANCTION_ID',
            message: 'Invalid sanction ID',
          },
        });
      }

      const sanction = await sanctionService.getById(id);

      if (!sanction) {
        return res.status(404).json({
          error: {
            code: 'SANCTION_NOT_FOUND',
            message: 'Sanction not found',
          },
        });
      }

      return res.json({
        data: sanction,
        meta: { action: 'getSanction' },
      });
    } catch (err) {
      next(err);
    }
  }

  async list(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void | Response> {
    try {
      const { incidentId, ruleId, isActive } = req.query;

      const filters: {
        incidentId?: number;
        ruleId?: number;
        isActive?: boolean;
      } = {};

      if (incidentId !== undefined) {
        filters.incidentId = parseInt(incidentId as string, 10);
      }

      if (ruleId !== undefined) {
        filters.ruleId = parseInt(ruleId as string, 10);
      }

      if (isActive !== undefined) {
        filters.isActive = isActive === 'true';
      }

      const sanctions = await sanctionService.list(filters);

      return res.json({
        data: sanctions,
        meta: { action: 'listSanctions' },
      });
    } catch (err) {
      next(err);
    }
  }

  async update(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void | Response> {
    try {
      const authReq = req as unknown as AuthRequest;
      const id = parseInt(req.params.id, 10);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          error: {
            code: 'INVALID_SANCTION_ID',
            message: 'Invalid sanction ID',
          },
        });
      }

      const {
        title,
        description,
        penaltyPoints,
        durationDays,
        startDate,
        endDate,
        isActive,
      } = req.body;

      const actorId = authReq.user?.id;

      if (!actorId) {
        return res.status(401).json({
          error: {
            code: 'UNAUTHENTICATED',
            message: 'Authentication required',
          },
        });
      }

      const updated = await sanctionService.update(
        id,
        {
          title,
          description,
          penaltyPoints,
          durationDays,
          startDate: startDate ? new Date(startDate) : undefined,
          endDate: endDate ? new Date(endDate) : undefined,
          isActive,
        },
        actorId
      );

      return res.json({
        data: updated,
        meta: { action: 'updateSanction' },
      });
    } catch (err) {
      next(err);
    }
  }

  async setActive(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void | Response> {
    try {
      const authReq = req as unknown as AuthRequest;
      const id = parseInt(req.params.id, 10);
      const isActive = req.path.endsWith('/activate');

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          error: {
            code: 'INVALID_SANCTION_ID',
            message: 'Invalid sanction ID',
          },
        });
      }

      const actorId = authReq.user?.id;

      if (!actorId) {
        return res.status(401).json({
          error: {
            code: 'UNAUTHENTICATED',
            message: 'Authentication required',
          },
        });
      }

      const sanction = await sanctionService.setActive(id, isActive, actorId);

      return res.json({
        data: sanction,
        meta: {
          action: isActive ? 'activateSanction' : 'deactivateSanction',
        },
      });
    } catch (err) {
      next(err);
    }
  }
}

export const sanctionController = new SanctionController();
