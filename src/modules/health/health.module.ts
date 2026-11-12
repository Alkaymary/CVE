import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';

/** Liveness and readiness probes (ADR-0034). Register it before feature modules. */
@Module({
  controllers: [HealthController],
})
export class HealthModule {}
