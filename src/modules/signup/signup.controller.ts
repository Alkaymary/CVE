import { Body, Controller, Get, Post, Req } from '@nestjs/common';
import { IsEmail, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { BillingService } from '../billing/billing.service';
import { Plan } from '../billing/plans';
import { Public } from '../auth/decorators';
import { SignupAccepted, SignupService, SignupVerified } from './signup.service';

const PHONE_PATTERN = /^[+0-9 ()\-]{5,32}$/;

class SignupBody {
  @IsString()
  @MinLength(1)
  @MaxLength(60)
  firstName: string;

  @IsString()
  @MinLength(1)
  @MaxLength(60)
  lastName: string;

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'birthDate must be YYYY-MM-DD' })
  birthDate: string;

  @IsString()
  @MinLength(2)
  @MaxLength(60)
  nationality: string;

  @IsString()
  @MinLength(1)
  @MaxLength(300)
  addressLine: string;

  @Matches(PHONE_PATTERN, { message: 'phone must look like a phone number' })
  phone: string;

  @IsEmail()
  @MaxLength(254)
  email: string;

  @Matches(/^[A-Za-z0-9._-]{3,32}$/, { message: 'username must be 3-32 letters, digits, dot, dash or underscore' })
  username: string;

  @IsString()
  @MinLength(10)
  @MaxLength(128)
  password: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  workspaceName: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  businessAddress?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  businessWebsite?: string;

  @IsOptional()
  @Matches(PHONE_PATTERN, { message: 'businessPhone must look like a phone number' })
  businessPhone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  planCode?: string;
}

class VerifyBody {
  @IsString()
  @MaxLength(128)
  token: string;
}

/**
 * Public self-serve onboarding. Neither route returns a token or a session: the
 * account only exists after the emailed token is redeemed, and the user then
 * signs in through the normal login.
 */
@Controller('signup')
export class SignupController {
  constructor(
    private readonly signup: SignupService,
    private readonly billing: BillingService,
  ) {}

  /** The plans a visitor can choose from, without exposing console data. */
  @Public()
  @Get('plans')
  plans(): Promise<Plan[]> {
    return this.billing.plans();
  }

  @Public()
  @Post()
  create(@Body() body: SignupBody, @Req() req: { ip?: string }): Promise<SignupAccepted> {
    return this.signup.signup(body, req.ip ?? 'unknown');
  }

  @Public()
  @Post('verify')
  verify(@Body() body: VerifyBody): Promise<SignupVerified> {
    return this.signup.verify(body.token);
  }
}
