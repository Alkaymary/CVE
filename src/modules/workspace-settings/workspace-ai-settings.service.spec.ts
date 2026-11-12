import 'reflect-metadata';
import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import type { ConfigService } from '@nestjs/config';
import type { DataSource, Repository } from 'typeorm';
import { WorkspaceAiSettingsEntity } from '../../core/entities/workspace-ai-settings.entity';
import { WorkspaceAiSettingsService } from './workspace-ai-settings.service';

const TODAY = new Date().toISOString().slice(0, 10);
const PLATFORM_KEY = 'platform-key-value';
const ENCRYPTION_KEY = 'a'.repeat(64);

const config = {
  get: (key: string) => {
    if (key === 'deepseek') {
      return {
        apiKey: PLATFORM_KEY,
        baseUrl: 'https://api.deepseek.com',
        model: 'deepseek-chat',
        timeoutMs: 5_000,
      };
    }
    if (key === 'encryption.secretKey') return ENCRYPTION_KEY;
    return undefined;
  },
} as unknown as ConfigService;

class FakeRepo {
  rows: WorkspaceAiSettingsEntity[] = [];

  findOne = async (options: { where: { workspaceId: number } }): Promise<WorkspaceAiSettingsEntity | null> =>
    this.rows.find((row) => row.workspaceId === options.where.workspaceId) ?? null;

  create = (input: Partial<WorkspaceAiSettingsEntity>): WorkspaceAiSettingsEntity =>
    input as WorkspaceAiSettingsEntity;

  save = async (row: WorkspaceAiSettingsEntity): Promise<WorkspaceAiSettingsEntity> => {
    const index = this.rows.findIndex((item) => item.workspaceId === row.workspaceId);
    if (index >= 0) this.rows[index] = row;
    else this.rows.push(row);
    return row;
  };

  delete = async (criteria: { workspaceId: number }): Promise<{ affected: number }> => {
    const before = this.rows.length;
    this.rows = this.rows.filter((row) => row.workspaceId !== criteria.workspaceId);
    return { affected: before - this.rows.length };
  };
}

/** Mirrors the conditional UPDATE: check the limit and increment in one step. */
const dataSource = (repo: FakeRepo) => ({
  query: async (_sql: string, params: unknown[]) => {
    const row = repo.rows.find((item) => item.workspaceId === params[0]);
    if (!row) return [];
    const used = row.counterDate === TODAY ? row.requestsToday : 0;
    if (row.dailyRequestLimit !== null && used >= row.dailyRequestLimit) return [];
    row.requestsToday = used + 1;
    row.counterDate = TODAY;
    return [{ requests_today: row.requestsToday, daily_request_limit: row.dailyRequestLimit }];
  },
});

const row = (overrides: Partial<WorkspaceAiSettingsEntity>): WorkspaceAiSettingsEntity => ({
  workspaceId: 1,
  enabled: false,
  apiKeyEncrypted: null,
  model: 'deepseek-chat',
  baseUrl: 'https://api.deepseek.com',
  dailyRequestLimit: null,
  allowReport: true,
  allowVerify: true,
  allowPoc: true,
  requestsToday: 0,
  counterDate: TODAY,
  updatedAt: new Date(),
  updatedBy: null,
  ...overrides,
});

describe('WorkspaceAiSettingsService', () => {
  let repo: FakeRepo;
  let service: WorkspaceAiSettingsService;

  beforeEach(() => {
    repo = new FakeRepo();
    service = new WorkspaceAiSettingsService(
      config,
      dataSource(repo) as unknown as DataSource,
      repo as unknown as Repository<WorkspaceAiSettingsEntity>,
    );
  });

  it('inherits the platform key when the department has no row', async () => {
    const view = await service.view(1);
    assert.equal(view.source, 'platform');
    assert.equal(view.configured, true);
    assert.equal(view.enabled, false);
    assert.equal((await service.resolve(1))?.apiKey, PLATFORM_KEY);
  });

  it('stores a department key encrypted and resolves it without exposing it', async () => {
    const view = await service.update(1, { enabled: true, apiKey: 'supplied-by-operator', model: 'deepseek-reasoner' }, 'master');
    assert.equal(view.source, 'department');
    assert.equal(view.hasKey, true);
    assert.equal(view.model, 'deepseek-reasoner');
    assert.equal(JSON.stringify(view).includes('supplied-by-operator'), false, 'the key never appears in a view');

    const stored = repo.rows[0];
    assert.ok(stored.apiKeyEncrypted);
    assert.notEqual(stored.apiKeyEncrypted, 'supplied-by-operator');

    const resolved = await service.resolve(1);
    assert.equal(resolved?.source, 'department');
    assert.equal(resolved?.apiKey, 'supplied-by-operator');
    assert.equal(resolved?.model, 'deepseek-reasoner');
  });

  it('falls back to the platform while the department override stays disabled', async () => {
    await service.update(1, { apiKey: 'department-key-value' }, 'master');
    const resolved = await service.resolve(1);
    assert.equal(resolved?.source, 'platform');
    assert.equal(resolved?.apiKey, PLATFORM_KEY);
  });

  it('rejects a plain-http endpoint because the API key travels in the request', async () => {
    await assert.rejects(
      () => service.update(1, { baseUrl: 'http://ai.internal.example' }, 'master'),
      /https/,
    );
    await assert.rejects(
      () => service.update(1, { model: 'not a model name' }, 'master'),
      /model must be/,
    );
  });

  it('counts a request against the daily limit and refuses the next one', async () => {
    repo.rows.push(row({ enabled: true, apiKeyEncrypted: 'sealed', dailyRequestLimit: 2 }));
    await service.consume(1);
    await service.consume(1);
    await assert.rejects(
      () => service.consume(1),
      (error: { getStatus?: () => number }) => error.getStatus?.() === 429,
    );
    assert.equal(repo.rows[0].requestsToday, 2);
  });

  it('does not count a department that never configured AI', async () => {
    await service.consume(9);
    assert.equal(repo.rows.length, 0);
  });

  it('applies feature switches only while the department override is enabled', async () => {
    repo.rows.push(row({ enabled: false, allowPoc: false }));
    await service.assertFeature(1, 'poc');
    repo.rows[0].enabled = true;
    await assert.rejects(() => service.assertFeature(1, 'poc'), /disabled for this department/);
    await service.assertFeature(1, 'report');
  });

  it('restores platform inheritance when the row is reset', async () => {
    repo.rows.push(row({ enabled: true, apiKeyEncrypted: 'sealed' }));
    const view = await service.reset(1);
    assert.equal(view.source, 'platform');
    assert.equal(view.hasKey, false);
    assert.equal(repo.rows.length, 0);
  });
});
