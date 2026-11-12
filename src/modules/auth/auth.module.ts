import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Logger } from '@nestjs/common';
import { AppConfig } from '../../config/configuration';
import { AssetEntity } from '../../core/entities/asset.entity';
import { ContainerEntity } from '../../core/entities/container.entity';
import { MembershipEntity } from '../../core/entities/membership.entity';
import { ServiceEntity } from '../../core/entities/service.entity';
import { TaskEntity } from '../../core/entities/task.entity';
import { UserAssetScopeEntity } from '../../core/entities/user-asset-scope.entity';
import { UserTopologyScopeEntity } from '../../core/entities/user-topology-scope.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CONSOLE_JWT, consoleJwtFactory } from './console-jwt.provider';
import { ConsoleAccountsController } from './console-accounts.controller';
import { ConsoleAccountsService } from './console-accounts.service';
import { ConsoleAuthController } from './console-auth.controller';
import { JwtAuthGuard } from './jwt-auth.guard';
import { LoginThrottleService } from './login-throttle.service';
import { MembershipsService } from './memberships.service';
import { MyWorkspacesController } from './my-workspaces.controller';
import { RolesGuard } from './roles.guard';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UserScopeService } from './user-scope.service';
import { TwoFactorService } from './two-factor.service';
import { BillingModule } from '../billing/billing.module';
import { WorkspacesModule } from '../workspaces/workspaces.module';
import { AccessModule } from '../access/access.module';
import { AuditModule } from '../audit/audit.module';

@Module({
  imports: [
    WorkspacesModule,
    BillingModule,
    AccessModule,
    AuditModule,
    TypeOrmModule.forFeature([
      UserEntity,
      MembershipEntity,
      WorkspaceEntity,
      UserAssetScopeEntity,
      UserTopologyScopeEntity,
      AssetEntity,
      ServiceEntity,
      TaskEntity,
      ContainerEntity,
    ]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (cs: ConfigService) => {
        const auth = cs.get<AppConfig['auth']>('auth');
        let secret = auth?.jwtSecret || '';
        if (!secret) {
          secret = 'cvem-dev-secret-change-me';
          new Logger('AuthModule').warn(
            'JWT_SECRET is not set â€” using an insecure dev fallback. Set JWT_SECRET in production.',
          );
        }
        return {
          secret,
          signOptions: { expiresIn: auth?.jwtExpiresIn || '12h' },
        } as JwtModuleOptions;
      },
    }),
  ],
  controllers: [AuthController, UsersController, ConsoleAuthController, ConsoleAccountsController, MyWorkspacesController],
  providers: [
    AuthService,
    LoginThrottleService,
    TwoFactorService,
    UsersService,
    UserScopeService,
    MembershipsService,
    ConsoleAccountsService,
    { provide: CONSOLE_JWT, inject: [ConfigService], useFactory: consoleJwtFactory },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
  exports: [AuthService, UsersService, UserScopeService, MembershipsService],
})
export class AuthModule {}
