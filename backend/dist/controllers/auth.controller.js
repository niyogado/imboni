"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = exports.AuthController = void 0;
const auth_service_1 = require("../services/auth.service");
class AuthController {
    // Public registration
    async register(req, res, next) {
        try {
            const { email, phone, password, firstName, lastName, roleName, } = req.body;
            const { user } = await auth_service_1.authService.register({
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
        }
        catch (err) {
            next(err);
        }
    }
    // Login
    async login(req, res, next) {
        try {
            const { email, password } = req.body;
            const { user, token } = await auth_service_1.authService.login({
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
        }
        catch (err) {
            next(err);
        }
    }
    // Get authenticated user profile
    async getProfile(req, res, next) {
        try {
            const authReq = req;
            if (!authReq.user) {
                res.status(401).json({
                    error: {
                        code: 'UNAUTHENTICATED',
                        message: 'Authentication required',
                    },
                });
                return;
            }
            const user = await auth_service_1.authService.getProfile(authReq.user.id);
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
        }
        catch (err) {
            next(err);
        }
    }
    // Approve registration
    async approveRegistration(req, res, next) {
        try {
            const authReq = req;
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
            const actor = await auth_service_1.authService.getProfile(actorId);
            if (!actor || actor.role.name !== 'ADMINISTRATOR') {
                res.status(403).json({
                    error: {
                        code: 'FORBIDDEN',
                        message: 'Only administrators can approve registrations',
                    },
                });
                return;
            }
            const updated = await auth_service_1.authService.approveRegistration(id, actorId);
            res.json({
                data: updated,
                meta: { action: 'approveRegistration' },
            });
        }
        catch (err) {
            next(err);
        }
    }
    // Reject registration
    async rejectRegistration(req, res, next) {
        try {
            const authReq = req;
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
            const actor = await auth_service_1.authService.getProfile(actorId);
            if (!actor || actor.role.name !== 'ADMINISTRATOR') {
                res.status(403).json({
                    error: {
                        code: 'FORBIDDEN',
                        message: 'Only administrators can reject registrations',
                    },
                });
                return;
            }
            const deactivated = await auth_service_1.authService.rejectRegistration(id, actorId);
            res.json({
                data: deactivated,
                meta: { action: 'rejectRegistration' },
            });
        }
        catch (err) {
            next(err);
        }
    }
    // List pending registrations
    async listPendingRegistrations(req, res, next) {
        try {
            const authReq = req;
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
            const actor = await auth_service_1.authService.getProfile(actorId);
            if (!actor || actor.role.name !== 'ADMINISTRATOR') {
                res.status(403).json({
                    error: {
                        code: 'FORBIDDEN',
                        message: 'Only administrators can view pending registrations',
                    },
                });
                return;
            }
            const pendingUsers = await auth_service_1.authService.listPendingRegistrations();
            res.json({
                data: pendingUsers,
                meta: { action: 'listPendingRegistrations' },
            });
        }
        catch (err) {
            next(err);
        }
    }
}
exports.AuthController = AuthController;
exports.authController = new AuthController();
//# sourceMappingURL=auth.controller.js.map