import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { IS_PUBLIC_KEY } from './decorators';
import { UsersService } from './users.service';

/** Global JWT guard. Skips routes marked @Public(); attaches the live user as req.user. */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly users: UsersService,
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
    let payload: { sub?: number };
    try {
      payload = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
    if (typeof payload?.sub !== 'number') {
      throw new UnauthorizedException('Invalid token payload');
    }
    const user = await this.users.findActive(payload.sub);
    if (!user) {
      throw new UnauthorizedException('User not found or deactivated');
    }
    req.user = user;
    return true;
  }
}
