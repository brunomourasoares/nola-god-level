import { Request, Response, NextFunction } from 'express';

/**
 * Public route middleware (sem autenticação)
 */
export function publicRoute(_req: Request, _res: Response, next: NextFunction): void {
  next();
}
