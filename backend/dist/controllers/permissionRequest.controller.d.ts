import { Request, Response, NextFunction } from 'express';
export declare class PermissionRequestController {
    create(req: Request, res: Response, next: NextFunction): Promise<void>;
    getById(req: Request, res: Response, next: NextFunction): Promise<void>;
    listActive(req: Request, res: Response, next: NextFunction): Promise<void>;
    listCancelled(req: Request, res: Response, next: NextFunction): Promise<void>;
    listByStatus(req: Request, res: Response, next: NextFunction): Promise<void>;
    listForParent(req: Request, res: Response, next: NextFunction): Promise<void>;
    list(req: Request, res: Response, next: NextFunction): Promise<void>;
    cancel(req: Request, res: Response, next: NextFunction): Promise<void>;
}
export declare const permissionRequestController: PermissionRequestController;
//# sourceMappingURL=permissionRequest.controller.d.ts.map