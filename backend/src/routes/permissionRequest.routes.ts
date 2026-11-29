
import { Router, Request, Response, NextFunction } from 'express';
import { permissionRequestController } from '../controllers/permissionRequest.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';

const router = Router();

const handle = (
  callback: (req: Request, res: Response, next: NextFunction) => any
) => (req: Request, res: Response, next: NextFunction) =>
  callback(req, res, next);

// Grant permission directly
router.post(
  '/',
  authenticate,
  authorize('HEADMASTER', 'DISCIPLINE_STAFF'),
  handle(permissionRequestController.create.bind(permissionRequestController))
);

// Static routes must come before /:id
router.get(
  '/active',
  authenticate,
  authorize('PARENT', 'TEACHER', 'HEADMASTER', 'ADMINISTRATOR'),
  handle(permissionRequestController.list.bind(permissionRequestController))
);

router.get(
  '/cancelled',
  authenticate,
  authorize('PARENT', 'TEACHER', 'HEADMASTER', 'ADMINISTRATOR'),
  handle(permissionRequestController.cancel.bind(permissionRequestController))
);

router.get(
  '/status/:status',
  authenticate,
  authorize('PARENT', 'TEACHER', 'HEADMASTER', 'ADMINISTRATOR'),
  handle(permissionRequestController.list.bind(permissionRequestController))
);

router.get(
  '/students/:studentId',
  authenticate,
  authorize('PARENT', 'TEACHER', 'HEADMASTER', 'ADMINISTRATOR'),
  handle(permissionRequestController.listForParent.bind(permissionRequestController))
);

router.get(
  '/:id',
  authenticate,
  authorize('PARENT', 'TEACHER', 'HEADMASTER', 'ADMINISTRATOR'),
  handle(permissionRequestController.getById.bind(permissionRequestController))
);

// Cancel an existing permission.
// Keep this route only if the corresponding controller method is retained.
router.patch(
  '/:id/cancel',
  authenticate,
  authorize('HEADMASTER', 'DISCIPLINE_STAFF', 'ADMINISTRATOR'),
  handle(permissionRequestController.cancel.bind(permissionRequestController))
);

export default router;
