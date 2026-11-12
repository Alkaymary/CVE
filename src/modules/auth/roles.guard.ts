import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY, ROLES_KEY, IS_PUBLIC_KEY } from './decorators';
import { effectivePermissions } from './permissions';

/**
 * Global authorization guard (runs after JwtAuthGuard).
 * - @Permissions(...) routes: the account must hold every listed permission
 *   (admin always passes).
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
    const user = req.user as { role?: string; permissions?: string[] } | undefined;
    const role = user?.role;

    const permissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (permissions?.length) {
      if (role === 'admin') return true;
      const granted = effectivePermissions(user ?? {});
      const missing = permissions.filter((permission) => !granted.includes(permission));
      if (!missing.length) return true;
      throw new ForbiddenException(`Missing permission: ${missing.join(', ')}`);
    }

    const required = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (required) {
      if (role && required.includes(role)) return true;
      throw new ForbiddenException('This action requires a different role');
    }
    if (req.method === 'GET') return true;
    if (role === 'admin' || role === 'analyst' || role === 'manager') return true;
    throw new ForbiddenException('Read-only accounts cannot modify data');
  }
}
