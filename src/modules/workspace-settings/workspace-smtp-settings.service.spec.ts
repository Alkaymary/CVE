import 'reflect-metadata';
import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import type { ConfigService } from '@nestjs/config';
import type { Repository } from 'typeorm';
import { WorkspaceSmtpSettingsEntity } from '../../core/entities/workspace-smtp-settings.entity';
import { WorkspaceSmtpSettingsService } from './workspace-smtp-settings.service';

const ENCRYPTION_KEY = 'b'.repeat(64);

const config = {
  get: (key: string) => ({
    'encryption.secretKey': ENCRYPTION_KEY,
    'email.host': 'smtp.platform.test',
    'email.port': 587,
    'email.secure': false,
    'email.user': 'platform-mailer',
    'email.pass': 'platform-secret',
    'email.from': 'cvem@platform.test',
  } as Record<string, unknown>)[key],
} as ConfigService;

class FakeRepo {
  rows: WorkspaceSmtpSettingsEntity[] = [];

  findOne = async (options: { where: { workspaceId: number } }): Promise<WorkspaceSmtpSettingsEntity | null> =>
    this.rows.find((row) => row.workspaceId === options.where.workspaceId) ?? null;

  create = (input: Partial<WorkspaceSmtpSettingsEntity>): WorkspaceSmtpSettingsEntity =>
    input as WorkspaceSmtpSettingsEntity;

  save = async (row: WorkspaceSmtpSettingsEntity): Promise<WorkspaceSmtpSettingsEntity> => {
    row.updatedAt = new Date();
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

const row = (overrides: Partial<WorkspaceSmtpSettingsEntity> = {}): WorkspaceSmtpSettingsEntity => ({
  workspaceId: 1,
  enabled: false,
  host: null,
  port: 587,
  secure: false,
  username: null,
  passwordEncrypted: null,
  fromAddress: null,
  updatedAt: new Date('2026-10-30T12:00:00.000Z'),
  updatedBy: null,
  ...overrides,
});

describe('email template precedence', () => {
  const build = (row: Partial<WorkspaceSmtpSettingsEntity>) => {
    const repo = { findOne: async () => ({ workspaceId: 1, ...row }) } as unknown as Repository<WorkspaceSmtpSettingsEntity>;
    return new WorkspaceSmtpSettingsService(config, repo, undefined);
  };

  it('prefers the event template, then the category, then the department default', async () => {
    const service = build({
      subjectTemplate: 'default-sub',
      htmlTemplate: 'default-html',
      categoryTemplates: { vulnerability: { subject: 'cat-sub', html: 'cat-html', updatedAt: '2026-01-01', updatedBy: 'ops' } },
      eventTemplates: { 'vulnerability.created': { subject: 'ev-sub', html: 'ev-html', updatedAt: '2026-01-02', updatedBy: 'ops' } },
    });
    assert.deepEqual(await service.templateForEvent(1, 'vulnerability.created'), { subjectTemplate: 'ev-sub', htmlTemplate: 'ev-html' });
    assert.deepEqual(await service.templateForEvent(1, 'vulnerability.updated'), { subjectTemplate: 'cat-sub', htmlTemplate: 'cat-html' });
    assert.deepEqual(await service.templateForEvent(1, 'asset.created'), { subjectTemplate: 'default-sub', htmlTemplate: 'default-html' });
    assert.deepEqual(await service.templateForEvent(1, 'not.an.event'), { subjectTemplate: 'default-sub', htmlTemplate: 'default-html' });
  });

  it('falls back to the built-in finding-on-asset template', async () => {
    const { FINDING_ON_ASSET_HTML, FINDING_ON_ASSET_SUBJECT } = await import('../delivery/finding-on-asset-template');
    const empty = build({});
    assert.deepEqual(await empty.templateForEvent(1, 'finding.created'), {
      subjectTemplate: FINDING_ON_ASSET_SUBJECT,
      htmlTemplate: FINDING_ON_ASSET_HTML,
    });
    assert.deepEqual(await empty.templateForEvent(null, 'finding.created'), {
      subjectTemplate: FINDING_ON_ASSET_SUBJECT,
      htmlTemplate: FINDING_ON_ASSET_HTML,
    });
  });
});

describe('WorkspaceSmtpSettingsService', () => {
  let repo: FakeRepo;
  let service: WorkspaceSmtpSettingsService;

  beforeEach(() => {
    repo = new FakeRepo();
    service = new WorkspaceSmtpSettingsService(config, repo as unknown as Repository<WorkspaceSmtpSettingsEntity>, undefined);
  });

  it('inherits the platform relay when the department has no row', async () => {
    const view = await service.view(1);
    assert.equal(view.source, 'platform');
    assert.equal(view.configured, true);
    assert.equal(view.host, 'smtp.platform.test');
    const resolved = await service.resolve(1);
    assert.equal(resolved?.source, 'platform');
    assert.equal(resolved?.pass, 'platform-secret');
  });

  it('uses the department relay, sealing the password and never returning it', async () => {
    const view = await service.update(1, {
      enabled: true,
      host: 'smtp.department.test',
      port: 465,
      secure: true,
      username: 'dept-mailer',
      password: 'department-secret',
      fromAddress: 'soc@department.test',
    }, 'master');

    assert.equal(view.source, 'department');
    assert.equal(view.hasPassword, true);
    assert.equal(JSON.stringify(view).includes('department-secret'), false);
    assert.notEqual(repo.rows[0].passwordEncrypted, 'department-secret');

    const resolved = await service.resolve(1);
    assert.equal(resolved?.source, 'department');
    assert.equal(resolved?.host, 'smtp.department.test');
    assert.equal(resolved?.pass, 'department-secret');
    assert.equal(resolved?.from, 'soc@department.test');
  });

  it('refuses to enable a relay without a host or a From address', async () => {
    await assert.rejects(
      () => service.update(1, { enabled: true }, 'master'),
      /host and fromAddress are required/,
    );
  });

  it('validates the port and the From address', async () => {
    await assert.rejects(() => service.update(1, { port: 0 }, 'master'), /port must be/);
    await assert.rejects(() => service.update(1, { port: 70000 }, 'master'), /port must be/);
    await assert.rejects(
      () => service.update(1, { fromAddress: 'not-an-address' }, 'master'),
      /valid email address/,
    );
    await assert.rejects(
      () => service.update(1, { host: 'https://smtp.example.test' }, 'master'),
      /without a scheme/,
    );
  });

  it('falls back to the platform while the department row is disabled', async () => {
    repo.rows.push(row({ enabled: false, host: 'smtp.department.test', fromAddress: 'soc@department.test' }));
    const resolved = await service.resolve(1);
    assert.equal(resolved?.source, 'platform');
  });

  it('restores platform inheritance on reset', async () => {
    repo.rows.push(row({ enabled: true, host: 'smtp.department.test', fromAddress: 'soc@department.test' }));
    const view = await service.reset(1);
    assert.equal(view.source, 'platform');
    assert.equal(repo.rows.length, 0);
  });
});
