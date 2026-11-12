import { Controller, Get, Param, ParseIntPipe, Post, Req } from '@nestjs/common';
import { ConsoleOnly, Roles } from '../auth/decorators';
import { PendingSignupView, SignupService, SignupVerified } from './signup.service';

/**
 * Console view of self-serve signups. Console-only by construction: a tenant
 * administrator cannot approve accounts, and this is the only path that works
 * when SMTP is not configured.
 */
@Controller('console/signups')
@ConsoleOnly()
@Roles('admin')
export class SignupAdminController {
  constructor(private readonly signup: SignupService) {}

  @Get()
  pending(): Promise<PendingSignupView[]> {
    return this.signup.pending();
  }

  @Post(':id/approve')
  approve(
    @Req() req: { user: { id: number; username: string } },
    @Param('id', ParseIntPipe) id: number,
  ): Promise<SignupVerified> {
    return this.signup.approve(id, req.user);
  }

  @Post(':id/reject')
  reject(
    @Req() req: { user: { id: number; username: string } },
    @Param('id', ParseIntPipe) id: number,
  ): Promise<{ rejected: true }> {
    return this.signup.reject(id, req.user);
  }
}
