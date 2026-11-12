import { ArgumentsHost, Catch, ExceptionFilter, Logger } from '@nestjs/common';
import type { Response } from 'express';
import { TooManyLoginAttemptsException } from './login-throttle.service';

/**
 * Turns a throttled sign-in into the response a client can act on: the standard
 * JSON error plus a `Retry-After` header. `HttpException` cannot carry headers, so
 * this filter is what makes the retry interval machine-readable.
 */
@Catch(TooManyLoginAttemptsException)
export class LoginThrottleFilter implements ExceptionFilter {
  private readonly logger = new Logger(LoginThrottleFilter.name);

  catch(exception: TooManyLoginAttemptsException, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const retryAfter = Math.max(exception.retryAfterSeconds, 1);
    this.logger.warn(`Throttled sign-in (${exception.scope}); retry after ${retryAfter}s`);
    response.setHeader('Retry-After', String(retryAfter));
    response.setHeader('Cache-Control', 'no-store');
    response.status(exception.getStatus()).json(exception.getResponse());
  }
}
