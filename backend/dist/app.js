"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const config_1 = require("./config");
const errorHandler_1 = require("./middleware/errorHandler");
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const user_routes_1 = __importDefault(require("./routes/user.routes"));
const student_routes_1 = __importDefault(require("./routes/student.routes"));
const incident_routes_1 = __importDefault(require("./routes/incident.routes"));
const rule_routes_1 = __importDefault(require("./routes/rule.routes"));
const sanction_routes_1 = __importDefault(require("./routes/sanction.routes"));
const permissionRequest_routes_1 = __importDefault(require("./routes/permissionRequest.routes"));
const notification_routes_1 = __importDefault(require("./routes/notification.routes"));
const attendance_routes_1 = __importDefault(require("./routes/attendance.routes"));
const auditLog_routes_1 = __importDefault(require("./routes/auditLog.routes"));
function createApp() {
    const app = (0, express_1.default)();
    // Trust proxy (important behind reverse proxy)
    app.set('trust proxy', 1);
    // Security middleware
    app.use((0, helmet_1.default)());
    app.use((0, cors_1.default)({
        origin: 'http://localhost:5173',
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
    }));
    // Body parsing
    app.use(express_1.default.json({ limit: '10kb' }));
    app.use(express_1.default.urlencoded({ extended: true, limit: '10kb' }));
    // Logging
    app.use((0, morgan_1.default)('combined'));
    // Health check
    app.get('/health', (_req, res) => {
        res.json({ status: 'ok', service: 'imboni-backend', env: config_1.config.nodeEnv });
    });
    // API routes
    app.use('/api/auth', auth_routes_1.default);
    app.use('/api/users', user_routes_1.default);
    app.use('/api/students', student_routes_1.default);
    app.use('/api/incidents', incident_routes_1.default);
    app.use('/api/rules', rule_routes_1.default);
    app.use('/api/sanctions', sanction_routes_1.default);
    app.use('/api/permissions', permissionRequest_routes_1.default);
    app.use('/api/notifications', notification_routes_1.default);
    app.use('/api/attendance', attendance_routes_1.default);
    app.use('/api/audit-logs', auditLog_routes_1.default);
    // 404 handler
    app.use(errorHandler_1.notFound);
    // Error handler (must be last)
    app.use(errorHandler_1.errorHandler);
    return app;
}
//# sourceMappingURL=app.js.map