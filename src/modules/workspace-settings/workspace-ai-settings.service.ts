import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import type { AppConfig } from '../../config/configuration';
import { openSecret, parseEncryptionKey, sealSecret } from '../../core/crypto/aes-gcm';
import { WorkspaceAiSettingsEntity } from '../../core/entities/workspace-ai-settings.entity';
import { assertWebhookUrl, WebhookUrlError } from '../delivery/webhook-url';

export interface AiSettingsView {
  workspaceId: number;
  /** True when an AI call from this department can actually reach a provider. */
  configured: boolean;
  source: 'department' | 'platform' | 'none';
  /** The department override is in use when true; otherwise the platform key applies. */
  enabled: boolean;
  model: string;
  baseUrl: string;
  hasKey: boolean;
  dailyRequestLimit: number | null;
  requestsToday: number;
  allowReport: boolean;
  allowVerify: boolean;
  allowPoc: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
}

export interface AiSettingsPatch {
  enabled?: boolean;
  /** `null` clears the stored key; a string replaces it; undefined leaves it untouched. */
  apiKey?: string | null;
  model?: string;
  baseUrl?: string;
  dailyRequestLimit?: number | null;
  allowReport?: boolean;
  allowVerify?: boolean;
  allowPoc?: boolean;
}

export interface ResolvedAiConfig {
  apiKey: string;
  model: string;
  baseUrl: string;
  timeoutMs: number;
  source: 'department' | 'platform';
}

const MODEL_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:/-]{0,119}$/;

/**
 * Resolves which AI configuration a department actually uses (ADR-0017).
 *
 * Three states, and the difference matters:
 *   - no row            -> inherit the platform key
 *   - row, enabled      -> use the department key, model and base URL
 *   - row, not enabled  -> inherit the platform key (the row is being prepared)
 *
 * The API key never leaves this service in clear text except as a resolved config
 * handed to the HTTP client. Every view carries `hasKey` instead.
 */
@Injectable()
export class WorkspaceAiSettingsService {
  private readonly encryptionKey: Buffer | null;

  constructor(
    private readonly config: ConfigService,
    private readonly dataSource: DataSource,
    @InjectRepository(WorkspaceAiSettingsEntity)
    private readonly repo: Repository<WorkspaceAiSettingsEntity>,
  ) {
    this.encryptionKey = parseEncryptionKey(config.get<string>('encryption.secretKey') ?? '');
  }

  private platform(): AppConfig['deepseek'] | undefined {
    return this.config.get<AppConfig['deepseek']>('deepseek');
  }

  async row(workspaceId: number): Promise<WorkspaceAiSettingsEntity | null> {
    return this.repo.findOne({ where: { workspaceId } });
  }

  async view(workspaceId: number): Promise<AiSettingsView> {
    const row = await this.row(workspaceId);
    const platform = this.platform();
    const platformReady = Boolean(platform?.apiKey);
    const departmentReady = Boolean(row?.enabled && row.apiKeyEncrypted);
    return {
      workspaceId,
      configured: departmentReady || platformReady,
      source: departmentReady ? 'department' : platformReady ? 'platform' : 'none',
      enabled: Boolean(row?.enabled),
      model: row?.model || platform?.model || 'deepseek-chat',
      baseUrl: row?.baseUrl || platform?.baseUrl || 'https://api.deepseek.com',
      hasKey: Boolean(row?.apiKeyEncrypted),
      dailyRequestLimit: row?.dailyRequestLimit ?? null,
      requestsToday: row?.requestsToday ?? 0,
      allowReport: row?.allowReport ?? true,
      allowVerify: row?.allowVerify ?? true,
      allowPoc: row?.allowPoc ?? true,
      updatedAt: row?.updatedAt ? row.updatedAt.toISOString() : null,
      updatedBy: row?.updatedBy ?? null,
    };
  }

  /** The provider configuration a call from this department should use, or null. */
  async resolve(workspaceId: number): Promise<ResolvedAiConfig | null> {
    const platform = this.platform();
    const row = await this.row(workspaceId);
    if (row?.enabled && row.apiKeyEncrypted) {
      if (!this.encryptionKey) {
        throw new BadRequestException(
          'ENCRYPTION_SECRET_KEY must be configured before a department key can be used',
        );
      }
      return {
        apiKey: openSecret(this.encryptionKey, row.apiKeyEncrypted),
        model: row.model,
        baseUrl: row.baseUrl,
        timeoutMs: platform?.timeoutMs ?? 120_000,
        source: 'department',
      };
    }
    if (platform?.apiKey) {
      return {
        apiKey: platform.apiKey,
        model: platform.model,
        baseUrl: platform.baseUrl,
        timeoutMs: platform.timeoutMs,
        source: 'platform',
      };
    }
    return null;
  }

  /** Refuses to start a provider call when the department has switched a feature off. */
  async assertFeature(workspaceId: number, feature: 'report' | 'verify' | 'poc'): Promise<void> {
    const row = await this.row(workspaceId);
    // Flags are part of the department override: while it is disabled, the platform
    // configuration applies unchanged.
    if (!row?.enabled) return;
    const allowed = feature === 'report' ? row.allowReport : feature === 'verify' ? row.allowVerify : row.allowPoc;
    if (!allowed) {
      throw new BadRequestException(`AI ${feature} is disabled for this department`);
    }
  }

  /**
   * Count one provider request against the department's daily quota.
   *
   * The check and the increment are one statement, so two concurrent requests cannot
   * both read "limit - 1" and both proceed. A department without a row is not counted:
   * there is nothing to count against.
   */
  async consume(workspaceId: number): Promise<void> {
    const updated: Array<{ requests_today: number; daily_request_limit: number | null }> =
      await this.dataSource.query(
        `UPDATE workspace_ai_settings
            SET requests_today = CASE WHEN counter_date = CURRENT_DATE THEN requests_today + 1 ELSE 1 END,
                counter_date = CURRENT_DATE
          WHERE workspace_id = $1
            AND (daily_request_limit IS NULL
                 OR counter_date <> CURRENT_DATE
                 OR requests_today < daily_request_limit)
        RETURNING requests_today, daily_request_limit`,
        [workspaceId],
      );
    if (updated.length) return;
    if (await this.row(workspaceId)) {
      throw new HttpException(
        'The daily AI request limit for this department is reached',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
  }

  async update(workspaceId: number, patch: AiSettingsPatch, actor: string | null): Promise<AiSettingsView> {
    const row = (await this.row(workspaceId)) ?? this.repo.create({
      workspaceId,
      enabled: false,
      apiKeyEncrypted: null,
      model: this.platform()?.model ?? 'deepseek-chat',
      baseUrl: this.platform()?.baseUrl ?? 'https://api.deepseek.com',
      dailyRequestLimit: null,
      allowReport: true,
      allowVerify: true,
      allowPoc: true,
      requestsToday: 0,
    });

    if (patch.enabled !== undefined) row.enabled = Boolean(patch.enabled);
    if (patch.model !== undefined) {
      const model = String(patch.model).trim();
      if (!MODEL_PATTERN.test(model)) {
        throw new BadRequestException('model must be 1-120 characters: letters, digits, dot, dash, underscore, colon or slash');
      }
      row.model = model;
    }
    if (patch.baseUrl !== undefined) row.baseUrl = this.normalizeBaseUrl(String(patch.baseUrl));
    if (patch.dailyRequestLimit !== undefined) {
      if (patch.dailyRequestLimit === null) {
        row.dailyRequestLimit = null;
      } else {
        const limit = Number(patch.dailyRequestLimit);
        if (!Number.isInteger(limit) || limit < 0 || limit > 1_000_000) {
          throw new BadRequestException('dailyRequestLimit must be a whole number between 0 and 1000000');
        }
        row.dailyRequestLimit = limit;
      }
    }
    if (patch.allowReport !== undefined) row.allowReport = Boolean(patch.allowReport);
    if (patch.allowVerify !== undefined) row.allowVerify = Boolean(patch.allowVerify);
    if (patch.allowPoc !== undefined) row.allowPoc = Boolean(patch.allowPoc);

    if (patch.apiKey !== undefined) {
      if (patch.apiKey === null || patch.apiKey === '') {
        row.apiKeyEncrypted = null;
        row.enabled = false;
      } else {
        const key = String(patch.apiKey).trim();
        if (key.length < 8 || key.length > 512) {
          throw new BadRequestException('apiKey must be between 8 and 512 characters');
        }
        if (!this.encryptionKey) {
          throw new BadRequestException(
            'ENCRYPTION_SECRET_KEY must be configured before a department key can be stored',
          );
        }
        row.apiKeyEncrypted = sealSecret(this.encryptionKey, key);
      }
    }

    row.updatedBy = actor;
    await this.repo.save(row);
    return this.view(workspaceId);
  }

  /** Back to platform inheritance: removes the row and any stored key. */
  async reset(workspaceId: number): Promise<AiSettingsView> {
    await this.repo.delete({ workspaceId });
    return this.view(workspaceId);
  }

  private normalizeBaseUrl(raw: string): string {
    const value = raw.trim();
    if (!value) throw new BadRequestException('baseUrl is required');
    let url: URL;
    try {
      url = assertWebhookUrl(value);
    } catch (error) {
      throw new BadRequestException(
        error instanceof WebhookUrlError ? error.message : 'baseUrl is not a valid URL',
      );
    }
    // The API key travels in this request, so plain HTTP is never acceptable here.
    if (url.protocol !== 'https:') {
      throw new BadRequestException('baseUrl must use https');
    }
    return `${url.origin}${url.pathname.replace(/\/+$/, '')}`;
  }
}
