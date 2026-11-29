"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sanctionController = exports.SanctionController = void 0;
const sanction_service_1 = require("../services/sanction.service");
class SanctionController {
    async create(req, res, next) {
        try {
            const authReq = req;
            const { incidentId, ruleId, title, description, penaltyPoints, durationDays, startDate, endDate, } = req.body;
            const actorId = authReq.user?.id;
            if (!actorId) {
                return res.status(401).json({
                    error: {
                        code: 'UNAUTHENTICATED',
                        message: 'Authentication required',
                    },
                });
            }
            const sanction = await sanction_service_1.sanctionService.create({
                incidentId: Number(incidentId),
                ruleId: Number(ruleId),
                issuedById: actorId,
                title,
                description,
                penaltyPoints,
                durationDays,
                startDate: startDate ? new Date(startDate) : undefined,
                endDate: endDate ? new Date(endDate) : undefined,
            }, actorId);
            return res.status(201).json({
                data: sanction,
                meta: { action: 'createSanction' },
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
                        code: 'INVALID_SANCTION_ID',
                        message: 'Invalid sanction ID',
                    },
                });
            }
            const sanction = await sanction_service_1.sanctionService.getById(id);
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
        }
        catch (err) {
            next(err);
        }
    }
    async list(req, res, next) {
        try {
            const { incidentId, ruleId, isActive } = req.query;
            const filters = {};
            if (incidentId !== undefined) {
                filters.incidentId = parseInt(incidentId, 10);
            }
            if (ruleId !== undefined) {
                filters.ruleId = parseInt(ruleId, 10);
            }
            if (isActive !== undefined) {
                filters.isActive = isActive === 'true';
            }
            const sanctions = await sanction_service_1.sanctionService.list(filters);
            return res.json({
                data: sanctions,
                meta: { action: 'listSanctions' },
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
                        code: 'INVALID_SANCTION_ID',
                        message: 'Invalid sanction ID',
                    },
                });
            }
            const { title, description, penaltyPoints, durationDays, startDate, endDate, isActive, } = req.body;
            const actorId = authReq.user?.id;
            if (!actorId) {
                return res.status(401).json({
                    error: {
                        code: 'UNAUTHENTICATED',
                        message: 'Authentication required',
                    },
                });
            }
            const updated = await sanction_service_1.sanctionService.update(id, {
                title,
                description,
                penaltyPoints,
                durationDays,
                startDate: startDate ? new Date(startDate) : undefined,
                endDate: endDate ? new Date(endDate) : undefined,
                isActive,
            }, actorId);
            return res.json({
                data: updated,
                meta: { action: 'updateSanction' },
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
            const sanction = await sanction_service_1.sanctionService.setActive(id, isActive, actorId);
            return res.json({
                data: sanction,
                meta: {
                    action: isActive ? 'activateSanction' : 'deactivateSanction',
                },
            });
        }
        catch (err) {
            next(err);
        }
    }
}
exports.SanctionController = SanctionController;
exports.sanctionController = new SanctionController();
//# sourceMappingURL=sanction.controller.js.map