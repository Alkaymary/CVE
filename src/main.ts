import 'reflect-metadata';
import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import type { NextFunction, Request, Response } from 'express';
import { join } from 'path';
import { DataSource } from 'typeorm';
import { AppModule } from './app.module';
import { AppConfig } from './config/configuration';
import { twoFactorKeyDecision } from './config/validate-env';

/**
 * Headers that cost nothing and close the cheap browser-side failures.
 *
 * A Content-Security-Policy is deliberately absent: the UI is a single page with
 * inline handlers and vendored script bundles, so a policy would need the whole
 * application audited first. Shipping a permissive one would add noise, not
 * protection.
 */
const SECURITY_HEADERS: ReadonlyArray<readonly [string, string]> = [
  ['X-Content-Type-Options', 'nosniff'],
  ['X-Frame-Options', 'SAMEORIGIN'],
  ['Referrer-Policy', 'strict-origin-when-cross-origin'],
  ['Permissions-Policy', 'camera=(), microphone=(), geolocation=()'],
];

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);

  // Only set when configured: a wrong value lets a client forge the address the
  // audit trail records, so the default stays "do not trust proxy headers".
  const http = config.get<AppConfig['http']>('http');
  if (http && http.trustProxy !== false) {
    app.set('trust proxy', http.trustProxy);
  }

  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  app.use((_req: Request, res: Response, next: NextFunction) => {
    for (const [name, value] of SECURITY_HEADERS) res.setHeader(name, value);
    next();
  });

  // Same-origin by default: the browser UI is served by this process. A list is
  // only needed for a separate front-end origin, and it must be explicit.
  const origins = http?.corsOrigins ?? [];
  if (origins.length > 0) {
    app.enableCors({
      origin: origins,
      methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Authorization', 'Content-Type', 'Accept', 'X-Workspace-Id'],
      exposedHeaders: ['Retry-After'],
      credentials: false,
      maxAge: 600,
    });
  }

  app.enableShutdownHooks();
  app.useStaticAssets(join(__dirname, '..', 'public'));

  await enforceTwoFactorKey(app, config);

  await app.listen(config.get<number>('port') ?? 3000);
}

/**
 * The two-factor key is the one secret whose requirement depends on stored data:
 * a fresh deployment has nothing to decrypt, a deployment with enrolled accounts
 * has secrets that only the original key can open. Refusing to start in the second
 * case protects real data; refusing in the first would block a safe install.
 */
async function enforceTwoFactorKey(
  app: NestExpressApplication,
  config: ConfigService,
): Promise<void> {
  const logger = new Logger('Bootstrap');
  const production = (process.env.NODE_ENV ?? '').trim().toLowerCase() === 'production';
  const configured = config.get<AppConfig['auth']>('auth')?.twoFactorEncryptionKey ?? '';

  let enrolled = 0;
  try {
    const rows = (await app.get(DataSource).query(
      `SELECT count(*)::int AS count FROM users
       WHERE mfa_enabled = true OR mfa_pending_secret_encrypted IS NOT NULL`,
    )) as Array<{ count: number | string }>;
    enrolled = Number(rows?.[0]?.count ?? 0);
  } catch (error) {
    // A missing table is a different failure with its own message; do not turn it
    // into a misleading "key is wrong" one.
    logger.warn(
      `Could not count two-factor enrolments: ${error instanceof Error ? error.message : String(error)}`,
    );
    return;
  }

  const decision = twoFactorKeyDecision(configured, enrolled);
  if (decision.fatal) {
    logger.error(decision.fatal);
    await app.close();
    process.exit(1);
  }
  if (production && decision.warning) logger.warn(decision.warning);
}

void bootstrap();
