import { Injectable, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';
import { openTenantFrame } from './tenant-context';

/**
 * Opens the tenant frame for every HTTP request before any guard runs. The
 * JWT guard binds the department into that frame, and every later call in the
 * request reads it through `currentTenant()`.
 */
@Injectable()
export class TenantFrameMiddleware implements NestMiddleware {
  use(_req: Request, _res: Response, next: NextFunction): void {
    openTenantFrame(() => next());
  }
}
