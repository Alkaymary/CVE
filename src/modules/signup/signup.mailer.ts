import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport } from 'nodemailer';
import { AppConfig } from '../../config/configuration';

/**
 * Sends the verification email for a pending signup.
 *
 * Returns false (never throws) when SMTP is not configured or the send fails:
 * the account simply stays pending, which is the safe direction. A missing relay
 * must never turn into an active account.
 */
@Injectable()
export class SignupMailer {
  private readonly logger = new Logger(SignupMailer.name);

  constructor(private readonly config: ConfigService) {}

  async sendVerification(email: string, token: string): Promise<boolean> {
    const smtp = this.config.get<AppConfig['email']>('email');
    if (!smtp?.host) {
      this.logger.warn('SMTP is not configured: signup verification email was not sent');
      return false;
    }

    const transport = createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: smtp.user ? { user: smtp.user, pass: smtp.pass } : undefined,
      connectionTimeout: smtp.timeoutMs,
      greetingTimeout: smtp.timeoutMs,
      socketTimeout: smtp.timeoutMs,
    });

    try {
      await transport.sendMail({
        from: smtp.from || 'no-reply@cvem.local',
        to: email,
        subject: 'Verify your CVEM account',
        text: [
          'Your CVEM account is pending verification.',
          '',
          'Redeem this token within 24 hours:',
          token,
          '',
          'POST it to /api/signup/verify as JSON: {"token":"<token>"}.',
          'If you did not request this account, ignore this email.',
        ].join('\n'),
      });
      return true;
    } catch (error) {
      this.logger.warn(
        `Signup verification email failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      return false;
    } finally {
      transport.close();
    }
  }
}
