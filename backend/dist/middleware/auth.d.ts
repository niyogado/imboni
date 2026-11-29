import { Request, Response, NextFunction } from 'express';
import { AuthUser } from '../types';
export declare function authenticate(req: Request, res: Response, next: NextFunction): void | Response;
export declare function optionalAuthenticate(req: Request, res: Response, next: NextFunction): void;
export declare function authorize(...allowedRoles: AuthUser['role'][]): (req: Request, res: Response, next: NextFunction) => void;
//# sourceMappingURL=auth.d.ts.map