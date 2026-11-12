import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import configuration, { AppConfig } from './config/configuration';
import { validateEnvironment } from './config/validate-env';
import { CoreModule } from './core/core.module';
import { TenancyModule } from './core/tenancy/tenancy.module';
import { AiModule } from './modules/ai/ai.module';
import { AssetsModule } from './modules/assets/assets.module';
import { AuditModule } from './modules/audit/audit.module';
import { AuthModule } from './modules/auth/auth.module';
import { BillingModule } from './modules/billing/billing.module';
import { SignupModule } from './modules/signup/signup.module';
import { CveFeedModule } from './modules/cvefeed/cvefeed.module';
import { CvesModule } from './modules/cves/cves.module';
import { DeliveryModule } from './modules/delivery/delivery.module';
import { DiagramsModule } from './modules/diagrams/diagrams.module';
import { ExposureModule } from './modules/exposure/exposure.module';
import { ExtensionsModule } from './modules/extensions/extensions.module';
import { HealthModule } from './modules/health/health.module';
import { MetricsModule } from './modules/metrics/metrics.module';
import { NvdModule } from './modules/nvd/nvd.module';
import { ProjectsModule } from './modules/projects/projects.module';
import { RedHatModule } from './modules/redhat/redhat.module';
import { TechDetectionModule } from './modules/tech-detection/tech-detection.module';
import { TopologyModule } from './modules/topology/topology.module';
import { WorkspacesModule } from './modules/workspaces/workspaces.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      // Refuses to boot in production with development secrets (ADR-0034).
      validate: validateEnvironment,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (cs: ConfigService) => {
        const db = cs.get<AppConfig['db']>('db');
        if (!db) {
          throw new Error('Database configuration is missing');
        }
        return {
          type: 'postgres' as const,
          host: db.host,
          port: db.port,
          username: db.user,
          password: db.password,
          database: db.name,
          autoLoadEntities: true,
          synchronize: db.synchronize,
        };
      },
    }),
    ScheduleModule.forRoot(),
    TenancyModule,
    HealthModule,
    MetricsModule,
    AuditModule,
    WorkspacesModule,
    BillingModule,
    SignupModule,
    AuthModule,
    CoreModule,
    CvesModule,
    AiModule,
    AssetsModule,
    ProjectsModule,
    TechDetectionModule,
    NvdModule,
    CveFeedModule,
    RedHatModule,
    TopologyModule,
    ExposureModule,
    DiagramsModule,
    ExtensionsModule,
    // L4. Imported last so durable corpus and resource-event bridges register after
    // every producer exists, and depend on CoreModule for DomainEvents.
    DeliveryModule,
  ],
})
export class AppModule {}
