import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BreakGlassGrantEntity } from '../../core/entities/break-glass-grant.entity';
import { MembershipEntity } from '../../core/entities/membership.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { AuditModule } from '../audit/audit.module';
import { BreakGlassController } from './break-glass.controller';
import { BreakGlassService } from './break-glass.service';

/**
 * Break-glass access (ADR-0015). Depends on AuditModule and repositories only,
 * so AuthModule can import it for the guard without a cycle.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([BreakGlassGrantEntity, UserEntity, MembershipEntity, WorkspaceEntity]),
    AuditModule,
  ],
  controllers: [BreakGlassController],
  providers: [BreakGlassService],
  exports: [BreakGlassService],
})
export class AccessModule {}
