"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ruleController = exports.RuleController = void 0;
const rule_service_1 = require("../services/rule.service");
class RuleController {
    async create(req, res, next) {
        try {
            const authReq = req;
            const { title, description, category, deductionPoints, isActive, } = req.body;
            const actorId = authReq.user?.id;
            if (!actorId) {
                return res.status(401).json({
                    error: {
                        code: 'UNAUTHENTICATED',
                        message: 'Authentication required',
                    },
                });
            }
            const rule = await rule_service_1.ruleService.create({
                title,
                description,
                category,
                deductionPoints,
                isActive,
            }, actorId);
            return res.status(201).json({
                data: rule,
                meta: { action: 'createRule' },
            });
        }
        catch (err) {
            next(err);
        }
    }
    async getById(req, res, next) {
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
            const rule = await rule_service_1.ruleService.getById(id);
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
        }
        catch (err) {
            next(err);
        }
    }
    async list(req, res, next) {
        try {
            const { category, isActive } = req.query;
            const filters = {};
            if (category !== undefined) {
                filters.category = category;
            }
            if (isActive !== undefined) {
                filters.isActive = isActive === 'true';
            }
            const rules = await rule_service_1.ruleService.list(filters);
            return res.json({
                data: rules,
                meta: { action: 'listRules' },
            });
        }
        catch (err) {
            next(err);
        }
    }
    async update(req, res, next) {
        try {
            const authReq = req;
            const id = parseInt(req.params.id, 10);
            if (!Number.isInteger(id) || id <= 0) {
                return res.status(400).json({
                    error: {
                        code: 'INVALID_RULE_ID',
                        message: 'Invalid rule ID',
                    },
                });
            }
            const { title, description, category, deductionPoints, isActive, } = req.body;
            const actorId = authReq.user?.id;
            if (!actorId) {
                return res.status(401).json({
                    error: {
                        code: 'UNAUTHENTICATED',
                        message: 'Authentication required',
                    },
                });
            }
            const updated = await rule_service_1.ruleService.update(id, {
                title,
                description,
                category,
                deductionPoints,
                isActive,
            }, actorId);
            return res.json({
                data: updated,
                meta: { action: 'updateRule' },
            });
        }
        catch (err) {
            next(err);
        }
    }
    async setActive(req, res, next) {
        try {
            const authReq = req;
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
            const rule = await rule_service_1.ruleService.setActive(id, isActive, actorId);
            return res.json({
                data: rule,
                meta: {
                    action: isActive ? 'activateRule' : 'deactivateRule',
                },
            });
        }
        catch (err) {
            next(err);
        }
    }
}
exports.RuleController = RuleController;
exports.ruleController = new RuleController();
//# sourceMappingURL=rule.controller.js.map