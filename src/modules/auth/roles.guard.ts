import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY, IS_PUBLIC_KEY } from './decorators';

/**
 * Global RBAC guard (runs after JwtAuthGuard).
 * - @Roles(...) routes: only the listed roles.
 * - GET routes: every authenticated role.
 * - Mutating routes: analyst and admin only.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;
    const req = context.switchToHttp().getRequest();
    const role = req.user?.role;
    const required = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (required) {
      if (role && required.includes(role)) return true;
      throw new ForbiddenException('This action requires a different role');
    }
    if (req.method === 'GET') return true;
    if (role === 'admin' || role === 'analyst') return true;
    throw new ForbiddenException('Read-only accounts cannot modify data');
  }
}
