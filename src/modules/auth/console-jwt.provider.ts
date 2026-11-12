import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { AppConfig } from '../../config/configuration';

/** DI token for the master-console signer, kept apart from the app signer. */
export const CONSOLE_JWT = 'CVEM_CONSOLE_JWT';

export function consoleJwtFactory(config: ConfigService): JwtService {
  const consoleConfig = config.get<AppConfig['console']>('console');
  let secret = consoleConfig?.jwtSecret || '';
  if (!secret) {
    secret = 'cvem-console-dev-secret-change-me';
    new Logger('ConsoleAuth').warn(
      'CONSOLE_JWT_SECRET is not set - using an insecure dev fallback. Set it in production.',
    );
  }
  return new JwtService({
    secret,
    signOptions: {
      expiresIn: (consoleConfig?.jwtExpiresIn || '8h') as JwtSignOptions['expiresIn'],
    },
  });
}
