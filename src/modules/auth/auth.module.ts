import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule, JwtModuleOptions } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Logger } from '@nestjs/common';
import { AppConfig } from '../../config/configuration';
import { UserEntity } from '../../core/entities/user.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { RolesGuard } from './roles.guard';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity]),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (cs: ConfigService) => {
        const auth = cs.get<AppConfig['auth']>('auth');
        let secret = auth?.jwtSecret || '';
        if (!secret) {
          secret = 'cvem-dev-secret-change-me';
          new Logger('AuthModule').warn(
            'JWT_SECRET is not set — using an insecure dev fallback. Set JWT_SECRET in production.',
          );
        }
        return {
          secret,
          signOptions: { expiresIn: auth?.jwtExpiresIn || '12h' },
        } as JwtModuleOptions;
      },
    }),
  ],
  controllers: [AuthController, UsersController],
  providers: [
    AuthService,
    UsersService,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
  exports: [AuthService],
})
export class AuthModule {}
