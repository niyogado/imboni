import { Router, Request, Response, NextFunction } from 'express';
import { ruleController } from '../controllers/rule.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';

const router = Router();

// Create rule - discipline staff and above
router.post('/', authenticate, authorize('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req: Request, res: Response, next: NextFunction) => ruleController.create(req, res, next));

// List rules - all authenticated roles can view conduct rules
router.get('/', authenticate, authorize('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF', 'TEACHER', 'PARENT'), (req: Request, res: Response, next: NextFunction) => ruleController.list(req, res, next));

// Get rule by ID
router.get('/:id', authenticate, authorize('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF', 'TEACHER', 'PARENT'), (req: Request, res: Response, next: NextFunction) => ruleController.getById(req, res, next));

// Update rule - discipline staff and above
router.put('/:id', authenticate, authorize('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req: Request, res: Response, next: NextFunction) => ruleController.update(req, res, next));

// Activate rule - discipline staff and above
router.post('/:id/activate', authenticate, authorize('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req: Request, res: Response, next: NextFunction) => ruleController.setActive(req, res, next));

// Deactivate rule - discipline staff and above
router.post('/:id/deactivate', authenticate, authorize('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req: Request, res: Response, next: NextFunction) => ruleController.setActive(req, res, next));

export default router;
