import { Request, Response, NextFunction } from 'express';
export declare class SanctionController {
    create(req: Request, res: Response, next: NextFunction): Promise<void | Response>;
    getById(req: Request, res: Response, next: NextFunction): Promise<void | Response>;
    list(req: Request, res: Response, next: NextFunction): Promise<void | Response>;
    update(req: Request, res: Response, next: NextFunction): Promise<void | Response>;
    setActive(req: Request, res: Response, next: NextFunction): Promise<void | Response>;
}
export declare const sanctionController: SanctionController;
//# sourceMappingURL=sanction.controller.d.ts.map