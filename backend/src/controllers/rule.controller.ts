import { Request, Response, NextFunction } from 'express';
import { ruleService } from '../services/rule.service';
import { AuthRequest } from '../types';

export class RuleController {
  async create(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void | Response> {
    try {
      const authReq = req as unknown as AuthRequest;
      const {
        title,
        description,
        category,
        deductionPoints,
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

      const rule = await ruleService.create(
        {
          title,
          description,
          category,
          deductionPoints,
          isActive,
        },
        actorId
      );

      return res.status(201).json({
        data: rule,
        meta: { action: 'createRule' },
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
            code: 'INVALID_RULE_ID',
            message: 'Invalid rule ID',
          },
        });
      }

      const rule = await ruleService.getById(id);

      if (!rule) {
        return res.status(404).json({
          error: {
            code: 'RULE_NOT_FOUND',
            message: 'Rule not found',
          },
        });
      }

      return res.json({
        data: rule,
        meta: { action: 'getRule' },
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
      const { category, isActive } = req.query;

      const filters: {
        category?: string;
        isActive?: boolean;
      } = {};

      if (category !== undefined) {
        filters.category = category as string;
      }

      if (isActive !== undefined) {
        filters.isActive = isActive === 'true';
      }

      const rules = await ruleService.list(filters);

      return res.json({
        data: rules,
        meta: { action: 'listRules' },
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
            code: 'INVALID_RULE_ID',
            message: 'Invalid rule ID',
          },
        });
      }

      const {
        title,
        description,
        category,
        deductionPoints,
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

      const updated = await ruleService.update(
        id,
        {
          title,
          description,
          category,
          deductionPoints,
          isActive,
        },
        actorId
      );

      return res.json({
        data: updated,
        meta: { action: 'updateRule' },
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
            code: 'INVALID_RULE_ID',
            message: 'Invalid rule ID',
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

      const rule = await ruleService.setActive(id, isActive, actorId);

      return res.json({
        data: rule,
        meta: {
          action: isActive ? 'activateRule' : 'deactivateRule',
        },
      });
    } catch (err) {
      next(err);
    }
  }
}

export const ruleController = new RuleController();
