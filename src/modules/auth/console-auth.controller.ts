import { Body, Controller, Get, HttpCode, Post, Req, UseFilters } from '@nestjs/common';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { AuthService, LoginResult, LoginSession, SafeUser } from './auth.service';
import { ConsoleOnly, Public } from './decorators';
import { LoginThrottleFilter } from './login-throttle.filter';

class ConsoleLoginBody {
  @IsString()
  @MaxLength(32)
  username: string;

  @IsString()
  @MaxLength(128)
  password: string;
}

class ConsoleVerifyBody {
  @IsString()
  @MinLength(20)
  @MaxLength(4096)
  challengeToken: string;

  @IsString()
  @MinLength(6)
  @MaxLength(32)
  code: string;
}

class ConsolePasswordBody {
  @IsString()
  @MaxLength(128)
  currentPassword: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  newPassword: string;
}

/**
 * Master-console sign-in (ADR-0029). It shares the credential and MFA machinery
 * with the application but never the realm: a console token is signed with
 * `CONSOLE_JWT_SECRET` and only the guard's console allowlist accepts it.
 */
@Controller('console/auth')
@UseFilters(LoginThrottleFilter)
export class ConsoleAuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  login(@Body() body: ConsoleLoginBody, @Req() req: { ip?: string }): Promise<LoginResult> {
    return this.auth.login(body.username, body.password, 'console', { ip: req.ip });
  }

  @Public()
  @Post('login/verify')
  @HttpCode(200)
  verifyLogin(@Body() body: ConsoleVerifyBody): Promise<LoginSession> {
    return this.auth.verifyLogin(body.challengeToken, body.code, 'console');
  }

  @ConsoleOnly()
  @Get('me')
  me(@Req() req: { user: SafeUser }): SafeUser {
    return req.user;
  }

  @ConsoleOnly()
  @Post('password')
  @HttpCode(200)
  async changePassword(
    @Req() req: { user: SafeUser },
    @Body() body: ConsolePasswordBody,
  ): Promise<{ changed: boolean }> {
    await this.auth.changePassword(req.user.id, body.currentPassword, body.newPassword);
    return { changed: true };
  }
}
