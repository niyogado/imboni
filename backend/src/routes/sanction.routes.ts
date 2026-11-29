import { Router, Request, Response, NextFunction } from 'express';
import { sanctionController } from '../controllers/sanction.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';

const router = Router();

// Create sanction - discipline staff and above; incident must be approved
router.post('/', authenticate, authorize('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req: Request, res: Response, next: NextFunction) => sanctionController.create(req, res, next));

// List sanctions - all authenticated roles
router.get('/', authenticate, authorize('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF', 'TEACHER', 'PARENT'), (req: Request, res: Response, next: NextFunction) => sanctionController.list(req, res, next));

// Get sanction by ID
router.get('/:id', authenticate, authorize('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF', 'TEACHER', 'PARENT'), (req: Request, res: Response, next: NextFunction) => sanctionController.getById(req, res, next));

// Update sanction - discipline staff and above
router.put('/:id', authenticate, authorize('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req: Request, res: Response, next: NextFunction) => sanctionController.update(req, res, next));

// Activate sanction - discipline staff and above
router.post('/:id/activate', authenticate, authorize('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req: Request, res: Response, next: NextFunction) => sanctionController.setActive(req, res, next));

// Deactivate sanction - discipline staff and above
router.post('/:id/deactivate', authenticate, authorize('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req: Request, res: Response, next: NextFunction) => sanctionController.setActive(req, res, next));

export default router;
