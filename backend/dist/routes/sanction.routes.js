"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const sanction_controller_1 = require("../controllers/sanction.controller");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const router = (0, express_1.Router)();
// Create sanction - discipline staff and above; incident must be approved
router.post('/', auth_1.authenticate, (0, rbac_1.authorize)('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req, res, next) => sanction_controller_1.sanctionController.create(req, res, next));
// List sanctions - all authenticated roles
router.get('/', auth_1.authenticate, (0, rbac_1.authorize)('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF', 'TEACHER', 'PARENT'), (req, res, next) => sanction_controller_1.sanctionController.list(req, res, next));
// Get sanction by ID
router.get('/:id', auth_1.authenticate, (0, rbac_1.authorize)('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF', 'TEACHER', 'PARENT'), (req, res, next) => sanction_controller_1.sanctionController.getById(req, res, next));
// Update sanction - discipline staff and above
router.put('/:id', auth_1.authenticate, (0, rbac_1.authorize)('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req, res, next) => sanction_controller_1.sanctionController.update(req, res, next));
// Activate sanction - discipline staff and above
router.post('/:id/activate', auth_1.authenticate, (0, rbac_1.authorize)('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req, res, next) => sanction_controller_1.sanctionController.setActive(req, res, next));
// Deactivate sanction - discipline staff and above
router.post('/:id/deactivate', auth_1.authenticate, (0, rbac_1.authorize)('ADMINISTRATOR', 'HEADMASTER', 'DISCIPLINE_STAFF'), (req, res, next) => sanction_controller_1.sanctionController.setActive(req, res, next));
exports.default = router;
//# sourceMappingURL=sanction.routes.js.map