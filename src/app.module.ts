import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import configuration, { AppConfig } from './config/configuration';
import { CoreModule } from './core/core.module';
import { AiModule } from './modules/ai/ai.module';
import { AssetsModule } from './modules/assets/assets.module';
import { AuthModule } from './modules/auth/auth.module';
import { CveFeedModule } from './modules/cvefeed/cvefeed.module';
import { CvesModule } from './modules/cves/cves.module';
import { DeliveryModule } from './modules/delivery/delivery.module';
import { DiagramsModule } from './modules/diagrams/diagrams.module';
import { ExposureModule } from './modules/exposure/exposure.module';
import { NvdModule } from './modules/nvd/nvd.module';
import { TechDetectionModule } from './modules/tech-detection/tech-detection.module';
import { TopologyModule } from './modules/topology/topology.module';
import { DastModule } from './modules/dast/dast.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, load: [configuration] }),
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
    AuthModule,
    CoreModule,
    CvesModule,
    AiModule,
    AssetsModule,
    TechDetectionModule,
    NvdModule,
    CveFeedModule,
    TopologyModule,
    ExposureModule,
    DastModule,
    DiagramsModule,
    // L4. Imported last so the corpus-changed bridge is registered after every
    // producer exists, and depends on CoreModule for DomainEvents.
    DeliveryModule,
  ],
})
export class AppModule {}
