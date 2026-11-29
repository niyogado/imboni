
import { Router, Request, Response, NextFunction } from 'express';
import { body } from 'express-validator';

import { authController } from '../controllers/auth.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';

const router = Router();

// Public: Register
router.post(
  '/register',
  [
    body('email')
      .isEmail()
      .withMessage('Valid email required'),

    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),

    body('firstName')
      .notEmpty()
      .withMessage('First name required'),

    body('lastName')
      .notEmpty()
      .withMessage('Last name required'),

    body('roleName')
      .notEmpty()
      .withMessage('Role required'),
  ],
  validateRequest,
  (req: Request, res: Response, next: NextFunction) =>
    authController.register(req, res, next)
);

// Public: Login
router.post(
  '/login',
  [
    body('email')
      .isEmail()
      .withMessage('Valid email required'),

    body('password')
      .notEmpty()
      .withMessage('Password required'),
  ],
  validateRequest,
  (req: Request, res: Response, next: NextFunction) =>
    authController.login(req, res, next)
);

// Protected: Get current user profile
router.get(
  '/me',
  authenticate,
  (req: Request, res: Response, next: NextFunction) =>
    authController.getProfile(req, res, next)
);

// Admin: Approve registration
router.post(
  '/registrations/:id/approve',
  authenticate,
  authorize('ADMINISTRATOR'),
  (req: Request, res: Response, next: NextFunction) =>
    authController.approveRegistration(req, res, next)
);

// Admin: Reject registration
router.post(
  '/registrations/:id/reject',
  authenticate,
  authorize('ADMINISTRATOR'),
  (req: Request, res: Response, next: NextFunction) =>
    authController.rejectRegistration(req, res, next)
);

// Admin: List pending registrations
router.get(
  '/pending-registrations',
  authenticate,
  authorize('ADMINISTRATOR'),
  (req: Request, res: Response, next: NextFunction) =>
    authController.listPendingRegistrations(req, res, next)
);

export default router;
