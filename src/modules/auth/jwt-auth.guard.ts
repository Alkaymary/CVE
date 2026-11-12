import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { DataSource } from 'typeorm';
import {
  CONSOLE_ACCESS_KEY,
  ConsoleAccessMode,
  IS_PUBLIC_KEY,
} from './decorators';
import { AuthRealm } from './auth.service';
import { CONSOLE_JWT } from './console-jwt.provider';
import { BreakGlassService } from '../access/break-glass.service';
import { TenantDataSourceManager } from '../../core/tenancy/tenant-data-source.manager';
import { bindTenant } from '../../core/tenancy/tenant-context';
import { MembershipsService } from './memberships.service';
import { isTenantDataPath } from './tenant-routes';
import { UsersService } from './users.service';

/**
 * Global JWT guard. Skips routes marked @Public(); attaches the live user as req.user.
 *
 * Two identity realms are accepted, never interchangeably:
 * - `app` tokens (application accounts) work everywhere;
 * - `console` tokens (master console accounts) work only on routes marked
 *   `@ConsoleAccess()`, and only console accounts may reach `@ConsoleOnly()`
 *   routes. Console tokens are signed with a different secret, so a forged or
 *   misdirected token fails verification rather than falling back.
 *
 * The request user is resolved to exactly one department (ADR-0014):
 * - a platform administrator (`users.role = 'admin'`) keeps the ADR-0012
 *   behaviour and may narrow to one department with `X-Workspace-Id`;
 * - a member acts under one membership, chosen by `X-Workspace-Id` only when the
 *   account actually holds that department.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  private readonly logger = new Logger(JwtAuthGuard.name);

  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    @Inject(CONSOLE_JWT) private readonly consoleJwt: JwtService,
    private readonly users: UsersService,
    private readonly memberships: MembershipsService,
    private readonly breakGlass: BreakGlassService,
    private readonly tenants: TenantDataSourceManager,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;
    const req = context.switchToHttp().getRequest();
    const [type, token] = String(req.headers.authorization || '').split(' ');
    if (type !== 'Bearer' || !token) {
      throw new UnauthorizedException('Missing or invalid authorization header');
    }
    const access = this.reflector.getAllAndOverride<ConsoleAccessMode | undefined>(CONSOLE_ACCESS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const realm = realmOfToken(token);
    if (realm === 'console' && !access) {
      throw new UnauthorizedException('This route is not available to the master console');
    }
    if (realm === 'app' && access === 'console-only') {
      throw new ForbiddenException('Console accounts only');
    }
    const signer = realm === 'console' ? this.consoleJwt : this.jwt;
    let payload: { sub?: number; tokenType?: string; realm?: string };
    try {
      payload = await signer.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
    if (typeof payload?.sub !== 'number' || payload.tokenType === 'mfa_challenge') {
      throw new UnauthorizedException('Invalid token payload');
    }
    if ((payload.realm === 'console' ? 'console' : 'app') !== realm) {
      throw new UnauthorizedException('Token realm does not match the signing key');
    }
    const user = await this.users.findActive(payload.sub);
    if (!user || (user.realm === 'console' ? 'console' : 'app') !== realm) {
      throw new UnauthorizedException('User not found or deactivated');
    }

    if (realm === 'console') {
      if (user.role !== 'admin') {
        throw new UnauthorizedException('Console account is not an administrator');
      }
      user.workspaceId = null;
      user.permissions = ['*'];
      user.scopeAll = true;
      req.user = user;
      return true;
    }

    const headerValue = Number(req.headers['x-workspace-id']);
    const requested = Number.isInteger(headerValue) && headerValue > 0 ? headerValue : null;

    if (user.role === 'admin') {
      user.workspaceId = requested;
      const path = String(req.originalUrl || req.url || '');
      if (isTenantDataPath(path)) {
        if (!requested) {
          throw new ForbiddenException(
            'Select a department and open an approved break-glass grant before reading its data',
          );
        }
        if (!(await this.breakGlass.isActive(user.id, requested))) {
          throw new ForbiddenException(
            'Break-glass approval is required to read this department',
          );
        }
        // The use is written to the department chain before the read is served.
        await this.breakGlass.recordAccess(
          { id: user.id, username: user.username, role: user.role, workspaceId: requested },
          requested,
          path,
        );
      }
      await this.enterTenantContext(requested);
      req.user = user;
      return true;
    }
    const membership = await this.memberships.resolve(user, requested);
    if (!membership) {
      throw new UnauthorizedException('This account has no active department membership');
    }
    const path = String(req.originalUrl || req.url || '');
    if (membership.workspaceStatus !== 'active' && !['GET', 'HEAD', 'OPTIONS'].includes(String(req.method).toUpperCase())) {
      if (!path.startsWith('/api/auth/')) {
        throw new ForbiddenException(
          membership.workspaceStatus === 'suspended'
            ? 'This department is suspended and read-only'
            : 'This department is archived and read-only',
        );
      }
    }
    user.workspaceId = membership.workspaceId;
    user.role = membership.role;
    user.permissions = membership.permissions;
    user.scopeAll = membership.scopeAll;
    await this.enterTenantContext(membership.workspaceId);
    req.user = user;
    return true;
  }

  /**
   * Binds the request to its department schema when routing is on (ADR-0032). A
   * failure to open that schema is an error, never a fallback to the control
   * tables: those hold older rows, and serving them would look current.
   */
  private async enterTenantContext(workspaceId: number | null): Promise<void> {
    if (workspaceId == null) return;
    let dataSource: DataSource | null;
    try {
      dataSource = await this.tenants.forWorkspace(workspaceId);
    } catch (error) {
      this.logger.error(
        `Department ${workspaceId} schema cannot be opened: ${error instanceof Error ? error.message : String(error)}`,
      );
      throw new ServiceUnavailableException('This department data is temporarily unavailable');
    }
    if (dataSource) bindTenant({ workspaceId, dataSource });
  }
}

/**
 * Reads the realm claim without verifying it, only to choose the signing key.
 * The token is still verified with that key immediately after, so a forged
 * claim can never be accepted.
 */
function realmOfToken(token: string): AuthRealm {
  try {
    const part = token.split('.')[1];
    if (!part) return 'app';
    const payload = JSON.parse(Buffer.from(part, 'base64url').toString('utf8')) as { realm?: unknown };
    return payload.realm === 'console' ? 'console' : 'app';
  } catch {
    return 'app';
  }
}
