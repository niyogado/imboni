"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const express_validator_1 = require("express-validator");
const auth_controller_1 = require("../controllers/auth.controller");
const auth_1 = require("../middleware/auth");
const validation_1 = require("../middleware/validation");
const router = (0, express_1.Router)();
// Public: Register
router.post('/register', [
    (0, express_validator_1.body)('email')
        .isEmail()
        .withMessage('Valid email required'),
    (0, express_validator_1.body)('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters'),
    (0, express_validator_1.body)('firstName')
        .notEmpty()
        .withMessage('First name required'),
    (0, express_validator_1.body)('lastName')
        .notEmpty()
        .withMessage('Last name required'),
    (0, express_validator_1.body)('roleName')
        .notEmpty()
        .withMessage('Role required'),
], validation_1.validateRequest, (req, res, next) => auth_controller_1.authController.register(req, res, next));
// Public: Login
router.post('/login', [
    (0, express_validator_1.body)('email')
        .isEmail()
        .withMessage('Valid email required'),
    (0, express_validator_1.body)('password')
        .notEmpty()
        .withMessage('Password required'),
], validation_1.validateRequest, (req, res, next) => auth_controller_1.authController.login(req, res, next));
// Protected: Get current user profile
router.get('/me', auth_1.authenticate, (req, res, next) => auth_controller_1.authController.getProfile(req, res, next));
// Admin: Approve registration
router.post('/registrations/:id/approve', auth_1.authenticate, (0, auth_1.authorize)('ADMINISTRATOR'), (req, res, next) => auth_controller_1.authController.approveRegistration(req, res, next));
// Admin: Reject registration
router.post('/registrations/:id/reject', auth_1.authenticate, (0, auth_1.authorize)('ADMINISTRATOR'), (req, res, next) => auth_controller_1.authController.rejectRegistration(req, res, next));
// Admin: List pending registrations
router.get('/pending-registrations', auth_1.authenticate, (0, auth_1.authorize)('ADMINISTRATOR'), (req, res, next) => auth_controller_1.authController.listPendingRegistrations(req, res, next));
exports.default = router;
//# sourceMappingURL=auth.routes.js.map