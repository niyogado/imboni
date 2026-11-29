"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const rule_controller_1 = require("../controllers/rule.controller");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const router = (0, express_1.Router)();
// Create rule - discipline staff and above
router.post('/', auth_1.authenticate, (0, rbac_1.authorize)('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req, res, next) => rule_controller_1.ruleController.create(req, res, next));
// List rules - all authenticated roles can view conduct rules
router.get('/', auth_1.authenticate, (0, rbac_1.authorize)('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF', 'TEACHER', 'PARENT'), (req, res, next) => rule_controller_1.ruleController.list(req, res, next));
// Get rule by ID
router.get('/:id', auth_1.authenticate, (0, rbac_1.authorize)('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF', 'TEACHER', 'PARENT'), (req, res, next) => rule_controller_1.ruleController.getById(req, res, next));
// Update rule - discipline staff and above
router.put('/:id', auth_1.authenticate, (0, rbac_1.authorize)('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req, res, next) => rule_controller_1.ruleController.update(req, res, next));
// Activate rule - discipline staff and above
router.post('/:id/activate', auth_1.authenticate, (0, rbac_1.authorize)('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req, res, next) => rule_controller_1.ruleController.setActive(req, res, next));
// Deactivate rule - discipline staff and above
router.post('/:id/deactivate', auth_1.authenticate, (0, rbac_1.authorize)('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req, res, next) => rule_controller_1.ruleController.setActive(req, res, next));
exports.default = router;
//# sourceMappingURL=rule.routes.js.map