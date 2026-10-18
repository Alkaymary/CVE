import { Body, Controller, Get, HttpCode, Post, Req } from '@nestjs/common';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { AuthService, SafeUser } from './auth.service';
import { Public } from './decorators';

class LoginBody {
  @IsString()
  @MaxLength(32)
  username: string;

  @IsString()
  @MaxLength(128)
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  login(@Body() body: LoginBody): Promise<{ accessToken: string; user: SafeUser }> {
    return this.auth.login(body.username, body.password);
  }

  @Get('me')
  me(@Req() req: { user: SafeUser }): SafeUser {
    return req.user;
  }
}
