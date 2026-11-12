import { Global, MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkspaceEntity } from '../entities/workspace.entity';
import { TenantFrameMiddleware } from './tenant-frame.middleware';
import { TenantDataSourceManager } from './tenant-data-source.manager';
import { TENANT_ENTITIES } from './tenant-entities';
import { TenantDb, tenantRepositoryProvider } from './tenant-repository';

/**
 * Department data plane (ADR-0016).
 *
 * Global because every feature module that owns a tenant entity needs the
 * repository tokens and the transactional helper.
 */
@Global()
@Module({
  imports: [TypeOrmModule.forFeature([WorkspaceEntity])],
  providers: [
    TenantDataSourceManager,
    TenantDb,
    ...TENANT_ENTITIES.map((entity) => tenantRepositoryProvider(entity)),
  ],
  exports: [TenantDataSourceManager, TenantDb, ...TENANT_ENTITIES.map((entity) => tenantRepositoryProvider(entity).provide)],
})
export class TenancyModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(TenantFrameMiddleware).forRoutes('*');
  }
}
