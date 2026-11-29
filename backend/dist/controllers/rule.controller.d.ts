import { Request, Response, NextFunction } from 'express';
export declare class RuleController {
    create(req: Request, res: Response, next: NextFunction): Promise<void | Response>;
    getById(req: Request, res: Response, next: NextFunction): Promise<void | Response>;
    list(req: Request, res: Response, next: NextFunction): Promise<void | Response>;
    update(req: Request, res: Response, next: NextFunction): Promise<void | Response>;
    setActive(req: Request, res: Response, next: NextFunction): Promise<void | Response>;
}
export declare const ruleController: RuleController;
//# sourceMappingURL=rule.controller.d.ts.map