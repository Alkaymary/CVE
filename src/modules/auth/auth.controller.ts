import { Body, Controller, Get, HttpCode, Post, Req, UseFilters } from '@nestjs/common';
import { IsString, MaxLength, MinLength } from 'class-validator';
import {
  AuthService,
  LoginResult,
  LoginSession,
  MfaProvision,
  MfaSetupResult,
  SafeUser,
} from './auth.service';
import { Public, Roles } from './decorators';
import { LoginThrottleFilter } from './login-throttle.filter';

class LoginBody {
  @IsString()
  @MaxLength(32)
  username: string;

  @IsString()
  @MaxLength(128)
  password: string;
}

class ChallengeBody {
  @IsString()
  @MinLength(20)
  @MaxLength(4096)
  challengeToken: string;
}

class VerifyLoginBody extends ChallengeBody {
  @IsString()
  @MinLength(6)
  @MaxLength(32)
  code: string;
}

class SetupStartBody {
  @IsString()
  @MaxLength(128)
  password: string;
}

class SetupConfirmBody {
  @IsString()
  @MinLength(6)
  @MaxLength(10)
  code: string;
}

class ChangePasswordBody {
  @IsString()
  @MaxLength(128)
  currentPassword: string;

  @IsString()
  @MinLength(8)
  @MaxLength(128)
  newPassword: string;
}

class DisableMfaBody extends SetupStartBody {
  @IsString()
  @MinLength(6)
  @MaxLength(32)
  code: string;
}

@Controller('auth')
@UseFilters(LoginThrottleFilter)
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  login(@Body() body: LoginBody, @Req() req: { ip?: string }): Promise<LoginResult> {
    return this.auth.login(body.username, body.password, 'app', { ip: req.ip });
  }

  @Public()
  @Post('login/verify')
  @HttpCode(200)
  verifyLogin(@Body() body: VerifyLoginBody): Promise<LoginSession> {
    return this.auth.verifyLogin(body.challengeToken, body.code);
  }

  @Public()
  @Post('login/setup/start')
  @HttpCode(200)
  beginLoginSetup(@Body() body: ChallengeBody): Promise<MfaProvision> {
    return this.auth.beginLoginSetup(body.challengeToken);
  }

  @Public()
  @Post('login/setup/confirm')
  @HttpCode(200)
  confirmLoginSetup(
    @Body() body: VerifyLoginBody,
  ): Promise<LoginSession & { recoveryCodes: string[] }> {
    return this.auth.confirmLoginSetup(body.challengeToken, body.code);
  }


  @Post('password')
  @HttpCode(200)
  changePassword(
    @Req() req: { user: { id: number } },
    @Body() body: ChangePasswordBody,
  ): Promise<{ changed: boolean }> {
    return this.auth.changePassword(req.user.id, body.currentPassword, body.newPassword)
      .then(() => ({ changed: true }));
  }

  @Get('me')
  me(@Req() req: { user: SafeUser }): SafeUser {
    return req.user;
  }

  @Get('2fa/status')
  mfaStatus(@Req() req: { user: SafeUser }): Promise<{
    enabled: boolean;
    required: boolean;
    recoveryCodesRemaining: number;
  }> {
    return this.auth.mfaStatus(req.user.id);
  }

  @Post('2fa/setup/start')
  @HttpCode(200)
  @Roles('admin', 'manager', 'analyst', 'viewer', 'auditor')
  startMfaSetup(
    @Req() req: { user: SafeUser },
    @Body() body: SetupStartBody,
  ): Promise<MfaProvision> {
    return this.auth.startMfaSetup(req.user.id, body.password);
  }

  @Post('2fa/setup/confirm')
  @HttpCode(200)
  @Roles('admin', 'manager', 'analyst', 'viewer', 'auditor')
  confirmMfaSetup(
    @Req() req: { user: SafeUser },
    @Body() body: SetupConfirmBody,
  ): Promise<MfaSetupResult> {
    return this.auth.confirmMfaSetup(req.user.id, body.code);
  }

  @Post('2fa/disable')
  @HttpCode(200)
  @Roles('admin', 'manager', 'analyst', 'viewer', 'auditor')
  disableMfa(
    @Req() req: { user: SafeUser },
    @Body() body: DisableMfaBody,
  ): Promise<SafeUser> {
    return this.auth.disableMfa(req.user.id, body.password, body.code);
  }
}
