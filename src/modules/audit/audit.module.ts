import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuditLogEntity } from '../../core/entities/audit-log.entity';
import { AuditAnchorService } from './audit-anchor.service';
import { AuditContextMiddleware } from './audit.middleware';
import { AuditController } from './audit.controller';
import { AuditEventListener } from './audit-event.listener';
import { AuditExceptionFilter } from './audit.exception-filter';
import { AuditInterceptor } from './audit.interceptor';
import { AuditService } from './audit.service';
import { AuditEventService } from './audit-event.service';
import { AuditTraceService } from './audit-trace.service';

/**
 * Append-only audit trail, event envelope (ADR-0030) and evidence packs.
 *
 * Deliberately depends on nothing but TypeORM, the scheduler and the global
 * event bus: auth, workspaces and delivery all import it, so it must never
 * import them back.
 */
@Module({
  imports: [TypeOrmModule.forFeature([AuditLogEntity])],
  controllers: [AuditController],
  providers: [
    AuditService,
    AuditEventService,
    AuditTraceService,
    AuditAnchorService,
    AuditEventListener,
    { provide: APP_INTERCEPTOR, useClass: AuditInterceptor },
    { provide: APP_FILTER, useClass: AuditExceptionFilter },
  ],
  exports: [AuditService, AuditTraceService, AuditEventService],
})
export class AuditModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(AuditContextMiddleware).forRoutes('*');
  }
}
