"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const permissionRequest_controller_1 = require("../controllers/permissionRequest.controller");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const router = (0, express_1.Router)();
const handle = (callback) => (req, res, next) => callback(req, res, next);
// Grant permission directly
router.post('/', auth_1.authenticate, (0, rbac_1.authorize)('HEADMASTER', 'DISCIPLINE_STAFF'), handle(permissionRequest_controller_1.permissionRequestController.create.bind(permissionRequest_controller_1.permissionRequestController)));
// Static routes must come before /:id
router.get('/active', auth_1.authenticate, (0, rbac_1.authorize)('PARENT', 'TEACHER', 'HEADMASTER', 'ADMINISTRATOR'), handle(permissionRequest_controller_1.permissionRequestController.list.bind(permissionRequest_controller_1.permissionRequestController)));
router.get('/cancelled', auth_1.authenticate, (0, rbac_1.authorize)('PARENT', 'TEACHER', 'HEADMASTER', 'ADMINISTRATOR'), handle(permissionRequest_controller_1.permissionRequestController.cancel.bind(permissionRequest_controller_1.permissionRequestController)));
router.get('/status/:status', auth_1.authenticate, (0, rbac_1.authorize)('PARENT', 'TEACHER', 'HEADMASTER', 'ADMINISTRATOR'), handle(permissionRequest_controller_1.permissionRequestController.list.bind(permissionRequest_controller_1.permissionRequestController)));
router.get('/students/:studentId', auth_1.authenticate, (0, rbac_1.authorize)('PARENT', 'TEACHER', 'HEADMASTER', 'ADMINISTRATOR'), handle(permissionRequest_controller_1.permissionRequestController.listForParent.bind(permissionRequest_controller_1.permissionRequestController)));
router.get('/:id', auth_1.authenticate, (0, rbac_1.authorize)('PARENT', 'TEACHER', 'HEADMASTER', 'ADMINISTRATOR'), handle(permissionRequest_controller_1.permissionRequestController.getById.bind(permissionRequest_controller_1.permissionRequestController)));
// Cancel an existing permission.
// Keep this route only if the corresponding controller method is retained.
router.patch('/:id/cancel', auth_1.authenticate, (0, rbac_1.authorize)('HEADMASTER', 'DISCIPLINE_STAFF', 'ADMINISTRATOR'), handle(permissionRequest_controller_1.permissionRequestController.cancel.bind(permissionRequest_controller_1.permissionRequestController)));
exports.default = router;
//# sourceMappingURL=permissionRequest.routes.js.map