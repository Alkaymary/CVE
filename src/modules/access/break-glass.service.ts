import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { BreakGlassGrantEntity } from '../../core/entities/break-glass-grant.entity';
import { MembershipEntity } from '../../core/entities/membership.entity';
import { UserEntity } from '../../core/entities/user.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { AuditService } from '../audit/audit.service';

export interface BreakGlassView {
  id: number;
  workspaceId: number;
  workspaceName: string;
  requesterUserId: number;
  requesterUsername: string;
  approverUserId: number | null;
  reason: string;
  ticketRef: string;
  status: string;
  requestedMinutes: number;
  requestedAt: Date;
  approvedAt: Date | null;
  expiresAt: Date | null;
  revokedAt: Date | null;
}

export interface BreakGlassActor {
  id: number;
  username: string;
  role: string;
  workspaceId?: number | null;
}

const MIN_REASON = 10;
const MIN_MINUTES = 15;
const MAX_MINUTES = 480;

/**
 * Break-glass access to one department (ADR-0015).
 *
 * Rules:
 * - only a platform administrator may request, and only for one department;
 * - the approver must be a different person: another platform administrator or
 *   the manager of that department;
 * - a grant covers reads only, carries an expiry, and every use is written to
 *   the department audit chain before the read is allowed.
 */
@Injectable()
export class BreakGlassService {
  constructor(
    @InjectRepository(BreakGlassGrantEntity) private readonly grants: Repository<BreakGlassGrantEntity>,
    @InjectRepository(UserEntity) private readonly users: Repository<UserEntity>,
    @InjectRepository(MembershipEntity) private readonly memberships: Repository<MembershipEntity>,
    @InjectRepository(WorkspaceEntity) private readonly workspaces: Repository<WorkspaceEntity>,
    private readonly audit: AuditService,
  ) {}

  async request(
    actor: BreakGlassActor,
    input: { workspaceId: number; reason: string; ticketRef: string; minutes?: number },
  ): Promise<BreakGlassView> {
    this.assertPlatformAdmin(actor);
    const workspace = await this.workspaces.findOne({ where: { id: Number(input.workspaceId) }, select: { id: true } });
    if (!workspace) throw new BadRequestException('Workspace not found');
    const reason = (input.reason || '').trim();
    const ticketRef = (input.ticketRef || '').trim();
    if (reason.length < MIN_REASON) {
      throw new BadRequestException(`A written reason of at least ${MIN_REASON} characters is required`);
    }
    if (!ticketRef) throw new BadRequestException('A ticket reference is required');
    const minutes = Number(input.minutes ?? 60);
    if (!Number.isInteger(minutes) || minutes < MIN_MINUTES || minutes > MAX_MINUTES) {
      throw new BadRequestException(`Access must last between ${MIN_MINUTES} and ${MAX_MINUTES} minutes`);
    }
    const open = await this.grants.find({
      where: { workspaceId: input.workspaceId, requesterUserId: actor.id, status: In(['pending', 'active']) },
    });
    if (open.length) throw new ConflictException('You already have a pending or active grant for this department');

    const saved = await this.grants.save(this.grants.create({
      workspaceId: input.workspaceId,
      requesterUserId: actor.id,
      reason,
      ticketRef,
      requestedMinutes: minutes,
      status: 'pending',
    }));
    await this.audit.record({
      workspaceId: input.workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'breakglass.requested',
      targetType: 'break_glass',
      targetId: saved.id,
      reason,
      metadata: { ticketRef, minutes },
    });
    return this.toView(saved);
  }

  async approve(actor: BreakGlassActor, id: number): Promise<BreakGlassView> {
    const grant = await this.find(id);
    if (grant.status !== 'pending') throw new ConflictException('Only a pending request can be approved');
    if (grant.requesterUserId === actor.id) {
      throw new ForbiddenException('A break-glass request must be approved by another person');
    }
    if (!(await this.canApprove(actor, grant.workspaceId))) {
      throw new ForbiddenException('Only another platform administrator or the department manager can approve');
    }
    const now = new Date();
    grant.status = 'active';
    grant.approverUserId = actor.id;
    grant.approvedAt = now;
    grant.expiresAt = new Date(now.getTime() + grant.requestedMinutes * 60_000);
    const saved = await this.grants.save(grant);
    // The approval itself must be provable in the department chain.
    await this.audit.recordOrFail({
      workspaceId: grant.workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'breakglass.approved',
      targetType: 'break_glass',
      targetId: grant.id,
      reason: grant.reason,
      metadata: { expiresAt: grant.expiresAt?.toISOString(), ticketRef: grant.ticketRef },
    });
    return this.toView(saved);
  }

  async deny(actor: BreakGlassActor, id: number): Promise<BreakGlassView> {
    const grant = await this.find(id);
    if (grant.status !== 'pending') throw new ConflictException('Only a pending request can be denied');
    if (!(await this.canApprove(actor, grant.workspaceId))) {
      throw new ForbiddenException('Only another platform administrator or the department manager can deny');
    }
    grant.status = 'denied';
    grant.deniedAt = new Date();
    grant.approverUserId = actor.id;
    const saved = await this.grants.save(grant);
    await this.audit.record({
      workspaceId: grant.workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'breakglass.denied',
      targetType: 'break_glass',
      targetId: grant.id,
    });
    return this.toView(saved);
  }

  async revoke(actor: BreakGlassActor, id: number): Promise<BreakGlassView> {
    const grant = await this.find(id);
    if (!['pending', 'active'].includes(grant.status)) throw new ConflictException('This grant is already closed');
    if (actor.role !== 'admin' && grant.requesterUserId !== actor.id) {
      throw new ForbiddenException('Only the requester or a platform administrator can revoke');
    }
    grant.status = 'revoked';
    grant.revokedAt = new Date();
    const saved = await this.grants.save(grant);
    await this.audit.record({
      workspaceId: grant.workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'breakglass.revoked',
      targetType: 'break_glass',
      targetId: grant.id,
    });
    return this.toView(saved);
  }

  /** True only for an approved, unexpired grant. */
  async isActive(userId: number, workspaceId: number): Promise<boolean> {
    const grant = await this.grants.findOne({
      where: { requesterUserId: userId, workspaceId, status: 'active' },
      order: { id: 'DESC' },
    });
    if (!grant) return false;
    if (!grant.expiresAt || grant.expiresAt.getTime() <= Date.now()) {
      grant.status = 'expired';
      await this.grants.save(grant);
      return false;
    }
    return true;
  }

  /** Records use of a grant before the read is served. */
  async recordAccess(actor: BreakGlassActor, workspaceId: number, path: string): Promise<void> {
    await this.audit.recordOrFail({
      workspaceId,
      actorUserId: actor.id,
      actorUsername: actor.username,
      action: 'breakglass.access',
      targetType: 'request',
      targetId: path.split('?')[0],
      metadata: { path: path.split('?')[0] },
    });
  }

  async list(actor: BreakGlassActor): Promise<BreakGlassView[]> {
    const where = actor.role === 'admin'
      ? {}
      : actor.workspaceId != null
        ? { workspaceId: actor.workspaceId }
        : null;
    if (where === null) return [];
    const rows = await this.grants.find({ where, order: { id: 'DESC' }, take: 100 });
    return Promise.all(rows.map((row) => this.toView(row)));
  }

  private assertPlatformAdmin(actor: BreakGlassActor): void {
    if (actor.role !== 'admin') throw new ForbiddenException('Only a platform administrator can request break-glass access');
  }

  private async canApprove(actor: BreakGlassActor, workspaceId: number): Promise<boolean> {
    if (actor.role === 'admin') return true;
    if (actor.role !== 'manager') return false;
    const membership = await this.memberships.findOne({
      where: { userId: actor.id, workspaceId, isActive: true },
    });
    return Boolean(membership);
  }

  private async find(id: number): Promise<BreakGlassGrantEntity> {
    const grant = await this.grants.findOne({ where: { id } });
    if (!grant) throw new NotFoundException(`Break-glass grant ${id} not found`);
    return grant;
  }

  private async toView(grant: BreakGlassGrantEntity): Promise<BreakGlassView> {
    const [workspace, requester] = await Promise.all([
      this.workspaces.findOne({ where: { id: grant.workspaceId }, select: { id: true, name: true } }),
      this.users.findOne({ where: { id: grant.requesterUserId }, select: { id: true, username: true } }),
    ]);
    return {
      id: grant.id,
      workspaceId: grant.workspaceId,
      workspaceName: workspace?.name ?? `#${grant.workspaceId}`,
      requesterUserId: grant.requesterUserId,
      requesterUsername: requester?.username ?? `#${grant.requesterUserId}`,
      approverUserId: grant.approverUserId ?? null,
      reason: grant.reason,
      ticketRef: grant.ticketRef,
      status: grant.status,
      requestedMinutes: grant.requestedMinutes,
      requestedAt: grant.requestedAt,
      approvedAt: grant.approvedAt ?? null,
      expiresAt: grant.expiresAt ?? null,
      revokedAt: grant.revokedAt ?? null,
    };
  }
}
