"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = exports.AuthService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const config_1 = require("../config");
const user_repository_1 = require("../repositories/user.repository");
const role_repository_1 = require("../repositories/role.repository");
const auditLog_repository_1 = require("../repositories/auditLog.repository");
class AuthService {
    async register(data) {
        // Find the requested role.
        const role = await role_repository_1.roleRepository.findByName(data.roleName);
        if (!role) {
            const err = new Error('Role not found');
            err.statusCode = 400;
            err.code = 'INVALID_ROLE';
            throw err;
        }
        // Administrators cannot register through the public registration form.
        if (role.name === 'ADMINISTRATOR') {
            const err = new Error('Administrator accounts cannot be created through public registration');
            err.statusCode = 403;
            err.code = 'ADMIN_REGISTRATION_FORBIDDEN';
            throw err;
        }
        // Check whether the email is already registered.
        const existing = await user_repository_1.userRepository.findByEmail(data.email);
        if (existing) {
            const err = new Error('Email already registered');
            err.statusCode = 409;
            err.code = 'EMAIL_EXISTS';
            throw err;
        }
        // Hash the password.
        const passwordHash = await bcryptjs_1.default.hash(data.password, config_1.config.bcryptSaltRounds);
        // New public registrations must wait for administrator approval.
        const user = await user_repository_1.userRepository.create({
            email: data.email,
            phone: data.phone,
            passwordHash,
            firstName: data.firstName,
            lastName: data.lastName,
            roleId: role.id,
            isActive: false,
        });
        // Record registration.
        await auditLog_repository_1.auditLogRepository.create({
            userId: user.id,
            action: 'REGISTER',
            entityType: 'User',
            entityId: user.id,
            newValues: {
                email: user.email,
                role: role.name,
                isActive: false,
            },
        });
        // Do not issue an authentication token to pending users.
        return { user };
    }
    async login(data) {
        const user = await user_repository_1.userRepository.findByEmail(data.email);
        if (!user) {
            await auditLog_repository_1.auditLogRepository.create({
                action: 'LOGIN_FAILED',
                entityType: 'User',
                newValues: {
                    email: data.email,
                    reason: 'user_not_found',
                },
                ipAddress: data.ipAddress,
                userAgent: data.userAgent,
            });
            const err = new Error('Invalid credentials');
            err.statusCode = 401;
            err.code = 'INVALID_CREDENTIALS';
            throw err;
        }
        // Check approval status before allowing login.
        if (!user.isActive) {
            const err = new Error('Your registration is pending administrator approval or your account is inactive.');
            err.statusCode = 403;
            err.code = 'ACCOUNT_PENDING_APPROVAL';
            throw err;
        }
        const isValid = await bcryptjs_1.default.compare(data.password, user.passwordHash);
        if (!isValid) {
            await auditLog_repository_1.auditLogRepository.create({
                userId: user.id,
                action: 'LOGIN_FAILED',
                entityType: 'User',
                entityId: user.id,
                newValues: {
                    reason: 'invalid_password',
                },
                ipAddress: data.ipAddress,
                userAgent: data.userAgent,
            });
            const err = new Error('Invalid credentials');
            err.statusCode = 401;
            err.code = 'INVALID_CREDENTIALS';
            throw err;
        }
        await user_repository_1.userRepository.updateLastLogin(user.id);
        const token = this.generateToken(user);
        await auditLog_repository_1.auditLogRepository.create({
            userId: user.id,
            action: 'LOGIN',
            entityType: 'User',
            entityId: user.id,
            ipAddress: data.ipAddress,
            userAgent: data.userAgent,
        });
        return { user, token };
    }
    generateToken(user) {
        const payload = {
            userId: user.id,
            email: user.email,
            role: user.role.name,
        };
        return jsonwebtoken_1.default.sign(payload, config_1.config.jwtSecret, {
            expiresIn: config_1.config.jwtExpiresIn,
        });
    }
    async getProfile(userId) {
        return user_repository_1.userRepository.findById(userId);
    }
    async approveRegistration(reqId, actorId) {
        const user = await user_repository_1.userRepository.findById(reqId);
        if (!user) {
            const err = new Error('User not found');
            err.statusCode = 404;
            err.code = 'USER_NOT_FOUND';
            throw err;
        }
        if (user.role.name === 'ADMINISTRATOR') {
            const err = new Error('Administrator accounts cannot be approved through public registration');
            err.statusCode = 403;
            err.code = 'ADMIN_APPROVAL_FORBIDDEN';
            throw err;
        }
        if (user.isActive) {
            const err = new Error('This account is already active');
            err.statusCode = 409;
            err.code = 'ACCOUNT_ALREADY_ACTIVE';
            throw err;
        }
        const updated = await user_repository_1.userRepository.update(reqId, {
            isActive: true,
        });
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'APPROVE_REGISTRATION',
            entityType: 'User',
            entityId: reqId,
            oldValues: { isActive: false },
            newValues: {
                isActive: true,
                role: user.role.name,
            },
        });
        return updated;
    }
    async rejectRegistration(reqId, actorId) {
        const user = await user_repository_1.userRepository.findById(reqId);
        if (!user) {
            const err = new Error('User not found');
            err.statusCode = 404;
            err.code = 'USER_NOT_FOUND';
            throw err;
        }
        if (user.isActive) {
            const err = new Error('Active accounts cannot be rejected as pending registrations');
            err.statusCode = 409;
            err.code = 'ACCOUNT_ALREADY_ACTIVE';
            throw err;
        }
        const deactivated = await user_repository_1.userRepository.deactivate(reqId);
        await auditLog_repository_1.auditLogRepository.create({
            userId: actorId,
            action: 'REJECT_REGISTRATION',
            entityType: 'User',
            entityId: reqId,
            oldValues: { isActive: false },
            newValues: {
                isActive: false,
                reason: 'rejected_by_admin',
            },
        });
        return deactivated;
    }
    async listPendingRegistrations() {
        return user_repository_1.userRepository.listPending();
    }
}
exports.AuthService = AuthService;
exports.authService = new AuthService();
//# sourceMappingURL=auth.service.js.map