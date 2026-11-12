import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkspaceExtensionPolicyEntity } from '../../core/entities/workspace-extension-policy.entity';

export type ExtensionCapability = 'webhook' | 'email' | 'telegram' | 'ai';

export interface ExtensionPolicyView {
  workspaceId: number;
  allowWebhook: boolean;
  allowEmail: boolean;
  allowTelegram: boolean;
  allowAi: boolean;
  source: 'default' | 'stored';
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface ExtensionPolicyPatch {
  allowWebhook?: boolean;
  allowEmail?: boolean;
  allowTelegram?: boolean;
  allowAi?: boolean;
}

const DEFAULTS = {
  allowWebhook: true,
  allowEmail: true,
  allowTelegram: true,
  allowAi: true,
} as const;

/**
 * Control-plane capability gates for one department (ADR-0031).
 *
 * Defaults are open so existing departments keep working until an operator
 * deliberately tightens them.
 */
@Injectable()
export class WorkspaceExtensionPolicyService {
  constructor(
    @InjectRepository(WorkspaceExtensionPolicyEntity)
    private readonly repo: Repository<WorkspaceExtensionPolicyEntity>,
  ) {}

  async view(workspaceId: number): Promise<ExtensionPolicyView> {
    const row = await this.repo.findOne({ where: { workspaceId } });
    if (!row) {
      return {
        workspaceId,
        ...DEFAULTS,
        source: 'default',
        updatedAt: null,
        updatedBy: null,
      };
    }
    return this.toView(row, 'stored');
  }

  async update(
    workspaceId: number,
    patch: ExtensionPolicyPatch,
    updatedBy: string | null,
  ): Promise<ExtensionPolicyView> {
    let row = await this.repo.findOne({ where: { workspaceId } });
    if (!row) {
      row = this.repo.create({
        workspaceId,
        ...DEFAULTS,
        updatedBy,
      });
    }
    if (patch.allowWebhook !== undefined) row.allowWebhook = Boolean(patch.allowWebhook);
    if (patch.allowEmail !== undefined) row.allowEmail = Boolean(patch.allowEmail);
    if (patch.allowTelegram !== undefined) row.allowTelegram = Boolean(patch.allowTelegram);
    if (patch.allowAi !== undefined) row.allowAi = Boolean(patch.allowAi);
    row.updatedBy = updatedBy;
    const saved = await this.repo.save(row);
    return this.toView(saved, 'stored');
  }

  async isAllowed(workspaceId: number, capability: ExtensionCapability): Promise<boolean> {
    const view = await this.view(workspaceId);
    return this.flag(view, capability);
  }

  /** Throws when a mutation targets a disabled capability. */
  async assertAllowed(workspaceId: number, capability: ExtensionCapability): Promise<void> {
    if (await this.isAllowed(workspaceId, capability)) return;
    throw new BadRequestException(
      `Extension capability "${capability}" is disabled for this department by policy`,
    );
  }

  flag(view: ExtensionPolicyView, capability: ExtensionCapability): boolean {
    if (capability === 'webhook') return view.allowWebhook;
    if (capability === 'email') return view.allowEmail;
    if (capability === 'telegram') return view.allowTelegram;
    return view.allowAi;
  }

  private toView(
    row: WorkspaceExtensionPolicyEntity,
    source: 'default' | 'stored',
  ): ExtensionPolicyView {
    return {
      workspaceId: row.workspaceId,
      allowWebhook: row.allowWebhook,
      allowEmail: row.allowEmail,
      allowTelegram: row.allowTelegram,
      allowAi: row.allowAi,
      source,
      updatedAt: row.updatedAt ? new Date(row.updatedAt).toISOString() : null,
      updatedBy: row.updatedBy,
    };
  }
}
