import { Injectable, Logger, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { createTransport } from 'nodemailer';
import { In, Repository } from 'typeorm';
import { versionMatches } from '../../common/version.util';
import { AssetEntity } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity } from '../../core/entities/asset-vuln.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { CveEntity } from '../../core/entities/cve.entity';
import { PersonEntity } from '../../core/entities/person.entity';
import { ProjectAlertEntity } from '../../core/entities/project-alert.entity';
import { ProjectOwnerEntity } from '../../core/entities/project-owner.entity';
import { ProjectEntity } from '../../core/entities/project.entity';
import { WorkspaceEntity } from '../../core/entities/workspace.entity';
import { certaintyForVersion } from '../../core/events/finding-technology';
import { currentTenant } from '../../core/tenancy/tenant-context';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import type { EmailBrandContext } from '../delivery/email-brand';
import { EmailServerService } from '../delivery/email-server.service';
import { buildEmailTemplate } from '../delivery/email-template';
import { WorkspaceSmtpSettingsService } from '../workspace-settings/workspace-smtp-settings.service';
import {
  buildProjectAlertMessage,
  MAX_ALERT_ITEMS,
} from './project-alert-message';

/** Findings are batched, so one corpus update produces one alert per project. */
const DEBOUNCE_MS = 15_000;
const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low', 'none'];

export interface ProjectAlertView {
  id: number;
  projectId: number;
  projectKey: string | null;
  projectName: string | null;
  ownerUserId: number | null;
  findingCount: number;
  assetCount: number;
  items: ProjectAlertEntity['items'];
  emailStatus: string;
  emailDetail: string | null;
  createdAt: string;
}

/**
 * Tells a project owner when new findings land on their assets.
 *
 * The matcher reports the ids it inserted; this service batches them per
 * department, so a corpus update that adds four hundred findings sends one
 * digest per project instead of four hundred mails. The alert row is written
 * even when the email cannot leave, so the event is never silent:
 * `email_status` says whether it was sent, skipped, or failed and why.
 *
 * Reads resolve per plane: the control tables first (where this deployment
 * stores project data today), then the department schema, so the alert follows
 * the same data the match just wrote.
 */
@Injectable()
export class ProjectFindingAlertsService implements OnApplicationShutdown {
  private readonly logger = new Logger(ProjectFindingAlertsService.name);
  private readonly pending = new Map<number, { ids: Set<number>; timer: NodeJS.Timeout }>();

  constructor(
    @InjectRepository(ProjectAlertEntity)
    private readonly alertRecords: Repository<ProjectAlertEntity>,
    @InjectTenantRepository(ProjectAlertEntity)
    private readonly alerts: Repository<ProjectAlertEntity>,
    @InjectRepository(ProjectEntity) private readonly projectRecords: Repository<ProjectEntity>,
    @InjectTenantRepository(ProjectEntity) private readonly projects: Repository<ProjectEntity>,
    @InjectRepository(ProjectOwnerEntity)
    private readonly ownerRecords: Repository<ProjectOwnerEntity>,
    @InjectTenantRepository(ProjectOwnerEntity)
    private readonly owners: Repository<ProjectOwnerEntity>,
    @InjectRepository(PersonEntity) private readonly personRecords: Repository<PersonEntity>,
    @InjectTenantRepository(PersonEntity) private readonly people: Repository<PersonEntity>,
    @InjectRepository(AssetEntity) private readonly assetRecords: Repository<AssetEntity>,
    @InjectTenantRepository(AssetEntity) private readonly assets: Repository<AssetEntity>,
    @InjectRepository(AssetVulnEntity)
    private readonly findingRecords: Repository<AssetVulnEntity>,
    @InjectTenantRepository(AssetVulnEntity)
    private readonly findings: Repository<AssetVulnEntity>,
    @InjectRepository(CveEntity) private readonly cves: Repository<CveEntity>,
    @InjectRepository(CpeEntity) private readonly cpes: Repository<CpeEntity>,
    @InjectRepository(AssetTechEntity) private readonly techRecords: Repository<AssetTechEntity>,
    @InjectTenantRepository(AssetTechEntity) private readonly techs: Repository<AssetTechEntity>,
    @InjectRepository(WorkspaceEntity) private readonly workspaces: Repository<WorkspaceEntity>,
    private readonly smtpSettings: WorkspaceSmtpSettingsService,
    private readonly emailServers: EmailServerService,
    private readonly config: ConfigService,
  ) {}

  /** Resolves the asset's department and queues its new findings. */
  async notifyForAsset(assetId: number, findingIds: number[]): Promise<void> {
    if (!findingIds.length) return;
    const asset = await this.assetRecords.findOne({ where: { id: assetId } })
      ?? await this.assets.findOne({ where: { id: assetId } });
    const workspaceId = asset?.workspaceId ?? currentTenant()?.workspaceId;
    if (!workspaceId) return;
    this.notify(workspaceId, findingIds);
  }

  /** Adds findings to the department's pending digest and restarts its timer. */
  notify(workspaceId: number, findingIds: number[]): void {
    if (!Number.isInteger(workspaceId) || workspaceId <= 0 || !findingIds.length) return;
    const entry = this.pending.get(workspaceId) ?? { ids: new Set<number>(), timer: null as unknown as NodeJS.Timeout };
    for (const id of findingIds) entry.ids.add(id);
    if (entry.timer) clearTimeout(entry.timer);
    entry.timer = setTimeout(() => { void this.flush(workspaceId); }, DEBOUNCE_MS);
    // A pending digest must not hold the process open during a deploy.
    (entry.timer as unknown as { unref?: () => void }).unref?.();
    this.pending.set(workspaceId, entry);
  }

  /** Writes the digest for everything queued in one department. */
  async flush(workspaceId: number): Promise<number> {
    const entry = this.pending.get(workspaceId);
    if (!entry) return 0;
    this.pending.delete(workspaceId);
    if (entry.timer) clearTimeout(entry.timer);
    const ids = [...entry.ids];
    if (!ids.length) return 0;
    try {
      return await this.deliver(workspaceId, ids);
    } catch (error) {
      this.logger.warn(
        `Could not deliver project alerts for department ${workspaceId}: ${error instanceof Error ? error.message : String(error)}`,
      );
      return 0;
    }
  }

  /** Alerts addressed to one account, newest first. */
  async forUser(viewerId: number, canManage: boolean, limit = 20): Promise<ProjectAlertView[]> {
    const take = Math.min(Math.max(limit, 1), 100);
    // A department manager answers for its projects, so they see every alert of
    // the department; a member sees the ones addressed to their own account.
    const where = canManage ? {} : { ownerUserId: viewerId };
    const controlRows = await this.alertRecords.find({
      where,
      order: { createdAt: 'DESC', id: 'DESC' },
      take,
    });
    const rows = controlRows.length
      ? controlRows
      : await this.alerts.find({ where, order: { createdAt: 'DESC', id: 'DESC' }, take });
    if (!rows.length) return [];
    const projectIds = [...new Set(rows.map((row) => row.projectId))];
    const projects = await this.projectRecords.find({ where: { id: In(projectIds) } });
    const byId = new Map(projects.map((project) => [project.id, project]));
    for (const id of projectIds) {
      if (byId.has(id)) continue;
      const scoped = await this.projects.findOne({ where: { id } });
      if (scoped) byId.set(id, scoped);
    }
    return rows.map((row) => ({
      id: row.id,
      projectId: row.projectId,
      projectKey: byId.get(row.projectId)?.key ?? null,
      projectName: byId.get(row.projectId)?.name ?? null,
      ownerUserId: row.ownerUserId ?? null,
      findingCount: row.findingCount,
      assetCount: row.assetCount,
      items: row.items ?? [],
      emailStatus: row.emailStatus,
      emailDetail: row.emailDetail,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async onApplicationShutdown(): Promise<void> {
    const workspaces = [...this.pending.keys()];
    await Promise.all(workspaces.map((workspaceId) => this.flush(workspaceId)));
  }

  // -------------------------------------------------------------------------

  private async deliver(workspaceId: number, findingIds: number[]): Promise<number> {
    let control = true;
    let findings = await this.findingRecords.find({ where: { id: In(findingIds) } });
    if (!findings.length) {
      control = false;
      findings = await this.findings.find({ where: { id: In(findingIds) } });
    }
    if (!findings.length) return 0;

    const assetIds = [...new Set(findings.map((row) => row.assetId))];
    const assets = control
      ? await this.assetRecords.find({ where: { id: In(assetIds) } })
      : await this.assets.find({ where: { id: In(assetIds) } });
    const assetById = new Map(assets.map((asset) => [asset.id, asset]));
    const cves = await this.cves.find({ where: { id: In([...new Set(findings.map((row) => row.cveId))]) } });
    const cveById = new Map(cves.map((cve) => [cve.id, cve]));
    const cpes = await this.cpes.find({ where: { cveId: In([...new Set(findings.map((row) => row.cveId))]) } });
    const techs = control
      ? await this.techRecords.find({ where: { assetId: In(assetIds) } })
      : await this.techs.find({ where: { assetId: In(assetIds) } });
    const techByAsset = new Map<number, AssetTechEntity[]>();
    for (const tech of techs) {
      const list = techByAsset.get(tech.assetId);
      if (list) list.push(tech);
      else techByAsset.set(tech.assetId, [tech]);
    }

    const byProject = new Map<number, AssetVulnEntity[]>();
    for (const finding of findings) {
      const asset = assetById.get(finding.assetId);
      if (!asset || asset.projectId == null) continue;
      const list = byProject.get(asset.projectId);
      if (list) list.push(finding);
      else byProject.set(asset.projectId, [finding]);
    }

    let written = 0;
    for (const [projectId, rows] of byProject) {
      const project = await this.projectRecords.findOne({ where: { id: projectId } })
        ?? await this.projects.findOne({ where: { id: projectId } });
      if (!project) continue;
      const items = rows
        .map((row) => {
          const asset = assetById.get(row.assetId);
          const match = this.componentFor(
            asset,
            techByAsset.get(row.assetId) ?? [],
            cpes.filter((cpe) => cpe.cveId === row.cveId),
          );
          const advisory = cveById.get(row.cveId);
          return {
            findingId: row.id,
            cveId: advisory?.cveId ?? `#${row.cveId}`,
            severity: (advisory?.severity ?? 'none').toLowerCase(),
            assetId: row.assetId,
            assetName: asset?.name ?? `#${row.assetId}`,
            assetUrl: asset?.url ?? asset?.ipAddress ?? null,
            component: match.component,
            version: match.version,
            product: match.product,
            technology: match.technology,
            technologyVendor: match.technologyVendor,
            confidence: match.confidence,
            certainty: match.certainty,
            cvssScore: advisory?.cvssScore ?? null,
          };
        })
        .sort((left, right) => SEVERITY_ORDER.indexOf(left.severity) - SEVERITY_ORDER.indexOf(right.severity));
      const recipients = await this.recipients(project, control);
      const status = await this.sendDigest(project, items, recipients, rows.length);
      const target = control ? this.alertRecords : this.alerts;
      await target.save(target.create({
        workspaceId,
        projectId: project.id,
        ownerUserId: project.ownerUserId ?? null,
        findingCount: rows.length,
        assetCount: new Set(rows.map((row) => row.assetId)).size,
        items: items.slice(0, MAX_ALERT_ITEMS),
        emailStatus: status.state,
        emailDetail: status.detail,
      }));
      written += 1;
    }
    return written;
  }

  /** The detected product the advisory matched, with the version that matched. */
  private componentFor(
    asset: AssetEntity | undefined,
    techs: AssetTechEntity[],
    cpes: CpeEntity[],
  ): {
    component: string | null;
    version: string | null;
    product: string | null;
    technology: string | null;
    technologyVendor: string | null;
    confidence: string | null;
    certainty: string | null;
  } {
    for (const tech of techs) {
      const matched = cpes.find((cpe) => (
        cpe.product.toLowerCase() === tech.product.toLowerCase()
        && (!cpe.vendor || cpe.vendor.toLowerCase() === tech.vendor.toLowerCase())
        && versionMatches(cpe, tech.version)
      ));
      if (matched) {
        return {
          component: tech.product,
          version: tech.version ?? null,
          product: matched.product || tech.product,
          technology: tech.name || tech.product,
          technologyVendor: tech.vendor || null,
          confidence: tech.confidence || null,
          certainty: certaintyForVersion(tech.version),
        };
      }
    }
    // The asset row is the last resort for the component; the advisory side is
    // still useful even when the technology was never detected.
    return {
      component: asset?.product || null,
      version: asset?.version ?? null,
      product: cpes[0]?.product ?? null,
      technology: asset?.product || null,
      technologyVendor: asset?.vendor || null,
      confidence: null,
      certainty: asset?.product ? certaintyForVersion(asset.version) : null,
    };
  }

  /**
   * Owners marked to receive finding alerts, with a usable email address.
   * Managers opt people in or out from the project settings screen.
   */
  private async recipients(project: ProjectEntity, control: boolean): Promise<string[]> {
    const ownerRepo = control ? this.ownerRecords : this.owners;
    const peopleRepo = control ? this.personRecords : this.people;
    const links = await ownerRepo.find({
      where: { projectId: project.id },
      order: { isPrimary: 'DESC', id: 'ASC' },
    });
    if (!links.length) return [];
    const people = await peopleRepo.find({ where: { id: In(links.map((link) => link.personId)) } });
    const byId = new Map(people.map((person) => [person.id, person]));
    const emails = new Set<string>();
    for (const link of links) {
      if (link.receivesFindingAlerts === false) continue;
      const person = byId.get(link.personId);
      if (person?.email) emails.add(person.email.trim().toLowerCase());
    }
    return [...emails];
  }

  private async loadBrand(workspaceId: number): Promise<EmailBrandContext> {
    const row = await this.workspaces.findOne({
      where: { id: workspaceId },
      select: ['id', 'name', 'logoDataUrl'],
    });
    return {
      departmentName: (row?.name ?? '').trim() || 'Xeander',
      logoDataUrl: row?.logoDataUrl ?? null,
    };
  }

  private async sendDigest(
    project: ProjectEntity,
    items: ProjectAlertEntity['items'],
    recipients: string[],
    total: number,
  ): Promise<{ state: 'sent' | 'skipped' | 'failed'; detail: string | null }> {
    if (!recipients.length) {
      return { state: 'skipped', detail: 'No finding-alert recipients are selected for this project' };
    }
    const email = this.config.get<{
      host: string;
      port: number;
      secure: boolean;
      user: string;
      pass: string;
      from: string;
      timeoutMs: number;
    }>('email');
    // A project can pin a named platform SMTP server; otherwise the department
    // default relay wins over the platform transport.
    let host = '';
    let port = email?.port ?? 587;
    let secure = email?.secure ?? false;
    let user = email?.user ?? '';
    let pass = email?.pass ?? '';
    let from = email?.from ?? '';
    if (project.smtpServerId != null) {
      try {
        const named = await this.emailServers.resolve(project.smtpServerId, project.workspaceId);
        host = named.host;
        port = named.port;
        secure = named.secure;
        user = named.user;
        pass = named.pass;
        from = named.from;
      } catch (error) {
        return {
          state: 'failed',
          detail: error instanceof Error ? error.message : 'Selected SMTP server is unavailable',
        };
      }
    } else {
      const relay = await this.smtpSettings.resolve(project.workspaceId).catch(() => null);
      host = relay?.host ?? email?.host ?? '';
      port = relay?.port ?? email?.port ?? 587;
      secure = relay?.secure ?? email?.secure ?? false;
      user = relay?.user || email?.user || '';
      pass = relay?.pass || email?.pass || '';
      from = relay?.from ?? email?.from ?? '';
    }
    if (!host || !from) {
      return { state: 'skipped', detail: 'SMTP is not configured on this platform' };
    }
    const shown = items.slice(0, MAX_ALERT_ITEMS);
    const templates = await this.smtpSettings.templateForEvent(project.workspaceId, 'finding.created');
    const brand = await this.loadBrand(project.workspaceId);
    const digestText = buildProjectAlertMessage({
      projectName: project.name,
      projectKey: project.key,
      total,
      items,
      limit: MAX_ALERT_ITEMS,
    }).text;

    try {
      const timeout = email?.timeoutMs ?? 10_000;
      const transport = createTransport({
        host,
        port,
        secure,
        auth: user ? { user, pass } : undefined,
        connectionTimeout: timeout,
        greetingTimeout: timeout,
        socketTimeout: timeout,
      });
      // One branded finding mail per discovery; the digest text is the plain-text fallback.
      for (const item of shown) {
        const content = buildEmailTemplate(
          {
            event: 'finding.created',
            deliveryId: `project-${project.id}-finding-${item.findingId}`,
            attempt: 1,
            sentAt: new Date().toISOString(),
            payload: {
              findingId: item.findingId,
              assetId: item.assetId,
              vulnerabilityId: item.findingId,
              status: 'open',
              assetName: item.assetName,
              assetUrl: item.assetUrl,
              cveId: item.cveId,
              severity: item.severity,
              cvssScore: item.cvssScore ?? null,
              technology: item.technology ?? item.component,
              technologyVendor: item.technologyVendor ?? null,
              technologyProduct: item.product ?? item.component,
              technologyVersion: item.version,
              confidence: item.confidence ?? null,
              certainty: item.certainty ?? null,
            },
            brand,
          },
          {
            subject: templates.subjectTemplate,
            html: templates.htmlTemplate,
          },
        );
        await transport.sendMail({
          from,
          to: recipients.join(', '),
          subject: content.subject ?? `[${brand.departmentName}] ${item.cveId} on ${item.assetName}`,
          text: digestText,
          html: content.html ?? undefined,
        });
      }
      transport.close();
      return { state: 'sent', detail: recipients.join(', ') };
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      this.logger.warn(`Project alert email failed for project ${project.id}: ${detail}`);
      return { state: 'failed', detail };
    }
  }
}

