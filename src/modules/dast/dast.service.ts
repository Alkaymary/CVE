import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException, OnModuleDestroy } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Interval } from '@nestjs/schedule';
import { DataSource, In, Repository } from 'typeorm';
import { createHash } from 'node:crypto';
import { AssetEntity, AssetStatus } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity, VulnStatus } from '../../core/entities/asset-vuln.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { ServiceEntity } from '../../core/entities/service.entity';
import { TaskEntity } from '../../core/entities/task.entity';
import { versionMatches } from '../../common/version.util';
import { BrowserScanner } from './browser-scanner';
import { ScanProfileEntity, ScanRunEntity } from './scan.entity';
import { EngineRunEntity } from './engine.entity';
import { ALL_ENGINE_KEYS, ENGINE_DEFINITIONS, EngineKey } from './engine.types';
import { StartScanDto } from './scan.dto';
import { StartTargetScanDto } from './target.dto';
import { RUNNING_STATES, ScanFinding, ScanProfile, TERMINAL_STATES } from './dast.types';
import { normalizedOrigin, redactText, redactUrl, ScanPolicy } from './scan-policy';
import { assessZapAlert } from './verdict-engine';
import { ZapClient } from './zap.client';
import { DastAuthProfileEntity } from './auth-profile.entity';
import { CreateDastAuthProfileDto } from './auth-profile.dto';
import { DastSecretBox } from './secret-box.service';
import { BrowserRecorderService } from './browser-recorder.service';
import { DastVaultSecretEntity } from './vault.entity';
import { CreateVaultSecretDto } from './vault.dto';

const WORKER_LOCK = 74103021;

@Injectable()
export class DastService implements OnModuleDestroy {
  private readonly logger = new Logger(DastService.name);
  private busy = false;
  private stopping = false;
  private abort: AbortController | null = null;
  private work: Promise<void> | null = null;

  constructor(
    @InjectRepository(ScanRunEntity) private readonly runs: Repository<ScanRunEntity>,
    @InjectRepository(ScanProfileEntity) private readonly profiles: Repository<ScanProfileEntity>,
    @InjectRepository(AssetEntity) private readonly assets: Repository<AssetEntity>,
    @InjectRepository(AssetTechEntity) private readonly techs: Repository<AssetTechEntity>,
    @InjectRepository(AssetVulnEntity) private readonly vulns: Repository<AssetVulnEntity>,
    @InjectRepository(CpeEntity) private readonly cpes: Repository<CpeEntity>,
    @InjectRepository(ServiceEntity) private readonly services: Repository<ServiceEntity>,
    @InjectRepository(TaskEntity) private readonly tasks: Repository<TaskEntity>,
    @InjectRepository(EngineRunEntity) private readonly engineRunRepo: Repository<EngineRunEntity>,
    @InjectRepository(DastAuthProfileEntity) private readonly authProfiles: Repository<DastAuthProfileEntity>,
    @InjectRepository(DastVaultSecretEntity) private readonly vault: Repository<DastVaultSecretEntity>,
    private readonly db: DataSource,
    private readonly zap: ZapClient,
    private readonly browser: BrowserScanner,
    private readonly secretBox: DastSecretBox,
    private readonly recorder: BrowserRecorderService,
  ) {}

  async status() {
    const settings = this.zap.settings;
    let version: string | null = null;
    if (settings.apiKey) { try { version = await this.zap.version(); } catch {} }
    return {
      configured: !!settings.apiKey, available: !!version, version,
      activeEnabled: settings.activeEnabled, allowAllAssets: settings.allowAllAssets, allowedOrigins: settings.allowedOrigins,
      activeRules: [{ id: '40012', name: 'Reflected XSS', proof: 'Browser canary execution' }, { id: '40018', name: 'SQL injection', proof: 'Candidate only; independent verification required' }],
      engines: ENGINE_DEFINITIONS,
      authenticatedScanning: this.secretBox.isConfigured(),
    };
  }

  private async asset(id: number): Promise<AssetEntity> {
    const asset = await this.assets.findOneBy({ id });
    if (!asset) throw new NotFoundException('Asset not found');
    return asset;
  }

  async start(assetId: number, dto: StartScanDto): Promise<ScanRunEntity> {
    const asset = await this.asset(assetId);
    if (asset.status !== AssetStatus.ACTIVE) throw new BadRequestException('Resume the asset before scanning');
    if (!asset.url) throw new BadRequestException('Asset has no URL');
    if (!this.zap.settings.apiKey) throw new BadRequestException('Configure ZAP_API_KEY first');
    if (dto.mode === 'active' && !this.zap.settings.activeEnabled) throw new BadRequestException('Active scanning is disabled in server configuration');
    if (dto.mode === 'active' && !dto.fullScan && !dto.activeRules.length) throw new BadRequestException('Choose at least one reviewed active rule');
    const profile: ScanProfile = {
      mode: dto.mode, fullScan: dto.fullScan, scopePath: dto.scopePath, excludedPaths: dto.excludedPaths,
      maxPages: dto.maxPages, maxDurationSeconds: dto.maxDurationSeconds,
      activeRules: dto.mode === 'active' ? dto.activeRules : [],
      engineKeys: dto.engineKeys?.length ? dto.engineKeys : dto.fullScan ? ALL_ENGINE_KEYS : dto.mode === 'active' ? ['xss', 'sqli'] : [],
      authProfileId: dto.authProfileId,
      vaultSecretId: dto.vaultSecretId,
    };
    const allowedOrigins = this.zap.settings.allowAllAssets ? [normalizedOrigin(asset.url)] : this.zap.settings.allowedOrigins.map(normalizedOrigin);
    try { new ScanPolicy(asset.url, profile, allowedOrigins); }
    catch (error) { throw new BadRequestException((error as Error).message); }
    // Serialize submissions for this asset without blocking the HTTP request on a scan.
    return this.db.transaction(async (manager) => {
      await manager.query('SELECT pg_advisory_xact_lock($1, $2)', [7410, assetId]);
      const repo = manager.getRepository(ScanRunEntity);
      if (await repo.exists({ where: { assetId, status: In(['queued', ...RUNNING_STATES]) } })) throw new ConflictException('An asset scan is already queued or running');
      await manager.getRepository(ScanProfileEntity).upsert({ assetId, name: dto.name, settings: profile }, ['assetId', 'name']);
      return repo.save(repo.create({ assetId, targetUrl: asset.url!, status: 'queued', profile, findings: [], warnings: [], tools: {}, coverage: { visited: [], failed: [], blockedRequests: 0, pageLimitReached: false, authenticated: false, formsSubmitted: false, activeProgress: null, alertsTruncated: false } }));
    });
  }

  async history(assetId: number) {
    await this.asset(assetId);
    return this.runs.find({ where: { assetId }, order: { createdAt: 'DESC' }, take: 20,
      select: ['id', 'assetId', 'status', 'profile', 'coverage', 'warnings', 'error', 'createdAt', 'startedAt', 'finishedAt', 'updatedAt'],
    });
  }

  async allRuns() {
    const runs = await this.runs.find({ order: { createdAt: 'DESC' }, take: 100 });
    return runs.map((run) => ({
      id: run.id, assetId: run.assetId, targetUrl: redactUrl(run.targetUrl), status: run.status,
      profile: run.profile, coverage: run.coverage, warnings: run.warnings, error: run.error,
      createdAt: run.createdAt, startedAt: run.startedAt, finishedAt: run.finishedAt,
      totalFindings: run.findings.length,
      counts: run.findings.reduce<Record<string, number>>((counts, finding) => { counts[finding.verdict] = (counts[finding.verdict] || 0) + 1; return counts; }, {}),
    }));
  }

  async savedProfiles(assetId: number) { await this.asset(assetId); return this.profiles.find({ where: { assetId }, order: { updatedAt: 'DESC' } }); }

  async authProfileList(assetId: number) {
    await this.asset(assetId);
    return this.authProfiles.find({ where: { assetId }, select: ['id', 'assetId', 'name', 'loginUrl', 'usernameSelector', 'passwordSelector', 'submitSelector', 'successSelector', 'enabled', 'createdAt', 'updatedAt'], order: { updatedAt: 'DESC' } });
  }

  async createAuthProfile(assetId: number, dto: CreateDastAuthProfileDto) {
    const asset = await this.asset(assetId);
    if (new URL(dto.loginUrl).origin !== new URL(asset.url!).origin) throw new BadRequestException('Login URL must use the asset origin');
    const profile = await this.authProfiles.save(this.authProfiles.create({ assetId, name: dto.name, loginUrl: dto.loginUrl, usernameSelector: dto.usernameSelector, passwordSelector: dto.passwordSelector, submitSelector: dto.submitSelector || null, successSelector: dto.successSelector || null, usernameCiphertext: this.secretBox.encrypt(dto.username), passwordCiphertext: this.secretBox.encrypt(dto.password), enabled: dto.enabled !== false }));
    return { id: profile.id, assetId, name: profile.name, loginUrl: profile.loginUrl, enabled: profile.enabled };
  }

  async removeAuthProfile(assetId: number, id: string) { await this.asset(assetId); await this.authProfiles.delete({ id, assetId }); return { deleted: true }; }

  async vaultList(assetId: number) {
    await this.asset(assetId);
    return this.vault.find({ where: { assetId }, select: ['id', 'assetId', 'name', 'type', 'metadata', 'enabled', 'createdAt', 'updatedAt'], order: { updatedAt: 'DESC' } });
  }

  async vaultCreate(assetId: number, dto: CreateVaultSecretDto) {
    const asset = await this.asset(assetId);
    const value = dto.value || {};
    for (const url of [value.loginUrl, value.url]) if (typeof url === 'string' && new URL(url).origin !== new URL(asset.url!).origin) throw new BadRequestException('Vault endpoint must use the asset origin');
    const secret = await this.vault.save(this.vault.create({ assetId, name: dto.name, type: dto.type, ciphertext: this.secretBox.encrypt(JSON.stringify(value)), metadata: dto.metadata || {}, enabled: dto.enabled !== false }));
    return { id: secret.id, assetId, name: secret.name, type: secret.type, enabled: secret.enabled };
  }

  async vaultRemove(assetId: number, id: string) { await this.asset(assetId); await this.vault.delete({ id, assetId }); return { deleted: true }; }

  async vaultPreview(assetId: number, secretId: string) {
    await this.asset(assetId);
    const secret = await this.vault.findOneBy({ id: secretId, assetId, enabled: true });
    if (!secret || secret.type !== 'browser_script') throw new BadRequestException('Only enabled browser scripts can be previewed');
    const value = JSON.parse(this.secretBox.decrypt(secret.ciphertext)) as Record<string, any>;
    return this.recorder.preview(Array.isArray(value.steps) ? value.steps : []);
  }

  async engines() { return ENGINE_DEFINITIONS; }

  async engineRuns(scanRunId: string) {
    const run = await this.runs.findOneBy({ id: scanRunId });
    if (!run) throw new NotFoundException('Scan not found');
    return this.engineRunRepo.find({ where: { scanRunId }, order: { engineKey: 'ASC' } });
  }

  async startTarget(kind: 'service' | 'task', targetId: number, dto: StartTargetScanDto) {
    const target = kind === 'service'
      ? await this.services.findOneBy({ id: targetId })
      : await this.tasks.findOneBy({ id: targetId });
    if (!target) throw new NotFoundException(`${kind} not found`);
    const where = kind === 'service'
      ? [{ serviceId: targetId, status: AssetStatus.ACTIVE }, ...((await this.tasks.findBy({ serviceId: targetId })).map((task) => ({ taskId: task.id, status: AssetStatus.ACTIVE })))]
      : [{ taskId: targetId, status: AssetStatus.ACTIVE }];
    const assets = await this.assets.find({ where, order: { position: 'ASC', id: 'ASC' } });
    const eligible = assets.filter((asset) => asset.url && ((asset as AssetEntity & { assessment?: { certainOpen?: number } }).assessment?.certainOpen || 0) > 0 || asset.url);
    const runs = [];
    for (const asset of eligible) {
      try {
        runs.push(await this.start(asset.id, {
          name: `${kind}:${targetId} smart ${new Date().toISOString()}`,
          mode: dto.mode, fullScan: dto.fullScan, scopePath: dto.scopePath, excludedPaths: [], maxPages: dto.maxPages,
          maxDurationSeconds: dto.maxDurationSeconds, activeRules: dto.activeRules, engineKeys: dto.engineKeys, authProfileId: dto.authProfileId, vaultSecretId: dto.vaultSecretId,
        }));
      } catch (error) {
        this.logger.warn(`Skipped ${kind} ${targetId} asset ${asset.id}: ${redactText(error instanceof Error ? error.message : String(error), 200)}`);
      }
    }
    return { target: { kind, id: targetId, name: target.name }, totalAssets: assets.length, eligibleAssets: eligible.length, queued: runs.map((run) => ({ id: run.id, assetId: run.assetId, targetUrl: redactUrl(run.targetUrl), status: run.status })), skipped: Math.max(0, eligible.length - runs.length), rule: 'CVE-linked inventory is recorded as version_match/candidate; DAST alerts require independent evidence.' };
  }

  async get(id: string, page = 1, full = false) {
    const run = await this.runs.findOneBy({ id });
    if (!run) throw new NotFoundException('Scan not found');
    if (page < 1 || page > 10_000) throw new BadRequestException('Invalid findings page');
    const counts = run.findings.reduce<Record<string, number>>((counts, finding) => {
      counts[finding.verdict] = (counts[finding.verdict] || 0) + 1;
      return counts;
    }, {});
    return { ...run, targetUrl: redactUrl(run.targetUrl), findings: full ? run.findings : run.findings.slice((page - 1) * 100, page * 100), totalFindings: run.findings.length, counts, page, pageSize: 100 };
  }

  async cancel(id: string) {
    const run = await this.runs.findOneBy({ id });
    if (!run) throw new NotFoundException('Scan not found');
    if (!TERMINAL_STATES.includes(run.status)) {
      // Atomic conditions avoid overwriting a worker's completed verdict/status.
      await this.runs.createQueryBuilder().update().set({ cancelRequested: true }).where('id = :id AND status IN (:...statuses)', { id, statuses: ['queued', ...RUNNING_STATES] }).execute();
      await this.runs.createQueryBuilder().update().set({ status: 'cancelled', finishedAt: new Date() }).where('id = :id AND status = :status', { id, status: 'queued' }).execute();
    }
    return this.get(id);
  }

  @Interval(2000)
  tick(): void {
    if (this.busy || this.stopping || !this.zap.settings.apiKey) return;
    this.busy = true;
    this.work = this.processNext().catch((error) => this.logger.error(redactText(error instanceof Error ? error.message : String(error), 300)))
      .finally(() => { this.busy = false; this.work = null; });
  }

  private async processNext(): Promise<void> {
    const connection = this.db.createQueryRunner();
    let locked = false;
    try {
      await connection.connect();
      const [{ acquired }] = await connection.query('SELECT pg_try_advisory_lock($1) AS acquired', [WORKER_LOCK]);
      locked = acquired;
      if (!locked) return;
      // No live worker can own a running job while this daemon lock is ours.
      const interrupted = await this.runs.find({ where: { status: In(RUNNING_STATES) } });
      if (interrupted.length) {
        await this.zap.stopAll();
        await this.runs.update({ status: In(RUNNING_STATES) }, { status: 'failed', finishedAt: new Date(), error: 'Worker interrupted; partial evidence retained. Start a new scan.' });
      }
      const run = await this.runs.findOne({ where: { status: 'queued' }, order: { createdAt: 'ASC' } });
      if (!run) return;
      await this.execute(run);
    } finally {
      if (locked) await connection.query('SELECT pg_advisory_unlock($1)', [WORKER_LOCK]);
      await connection.release();
    }
  }

  private async inventory(run: ScanRunEntity, asset: AssetEntity): Promise<void> {
    const techs = await this.techs.findBy({ assetId: asset.id });
    const identities = techs.filter((tech) => tech.matchable).map((tech) => ({ ...tech, source: 'stored' }));
    if (asset.vendor && asset.product) identities.push({ name: asset.name, vendor: asset.vendor, product: asset.product, version: asset.version, source: 'manual', confidence: 'tentative', detectedAt: asset.updatedAt } as typeof identities[number]);
    run.technologySnapshot = identities.map(({ name, vendor, product, version, source, detectedAt }) => ({ name, vendor, product, version, source, observedAt: detectedAt }));
    const linked = await this.vulns.find({ where: { assetId: asset.id, status: In([VulnStatus.OPEN, VulnStatus.TRIAGED]) }, relations: { cve: true }, take: 1001, order: { id: 'ASC' } });
    if (linked.length > 1000) run.warnings.push('CVE inventory capped at 1000 linked findings.');
    const candidates = linked.slice(0, 1000);
    const cpes = candidates.length ? await this.cpes.find({ where: { cveId: In(candidates.map((v) => v.cveId)), vulnerable: true } }) : [];
    for (const linkedCve of candidates) {
      const rows = cpes.filter((cpe) => cpe.cveId === linkedCve.cveId);
      const matches = identities.filter((tech) => rows.some((cpe) => cpe.vendor === tech.vendor && cpe.product === tech.product));
      const hit = matches.find((tech) => tech.version && /^\d+(?:\.\d+)*$/.test(tech.version) && rows.some((cpe) => cpe.vendor === tech.vendor && cpe.product === tech.product && versionMatches(cpe, tech.version)));
      const finding: ScanFinding = {
        key: `cve:${linkedCve.cve.cveId}`, kind: 'cve', cveId: linkedCve.cve.cveId, ruleId: null,
        title: linkedCve.cve.cveId, severity: (linkedCve.cve.severity || 'unknown').toLowerCase(),
        verdict: hit ? 'version_match' : 'candidate',
        reason: hit ? 'Stored product/version matches a vulnerable CPE range. Configuration, backports and CVE prerequisites still require verification.' : 'Linked CVE without sufficient current version/prerequisite evidence.',
        url: null, parameter: null, scannerConfidence: null, solution: null,
        evidence: [{ source: 'inventory', observedAt: hit?.detectedAt?.toISOString() || asset.updatedAt.toISOString(), observed: hit ? `${hit.source}: ${hit.vendor}:${hit.product} ${hit.version}` : 'Existing linked CVE; no independently confirmed proof.' }],
      };
      run.findings.push(finding);
    }
  }

  private async execute(run: ScanRunEntity): Promise<void> {
    const controller = new AbortController(); this.abort = controller;
    const timeout = setTimeout(() => controller.abort(new Error('Scan time budget exhausted')), run.profile.maxDurationSeconds * 1000);
    const cancellation = setInterval(() => {
      void this.runs.findOneBy({ id: run.id }).then((latest) => { if (!latest || latest.cancelRequested) controller.abort(new Error('Scan cancelled')); }).catch(() => controller.abort(new Error('Lost database connection')));
    }, 1000);
    const checkpoint = async () => {
      controller.signal.throwIfAborted();
      const latest = await this.runs.findOneBy({ id: run.id });
      if (!latest || latest.cancelRequested) { controller.abort(new Error('Scan cancelled')); controller.signal.throwIfAborted(); }
    };
    const persist = async () => {
      await this.runs.update(run.id, { status: run.status, coverage: run.coverage, findings: run.findings, warnings: run.warnings, tools: run.tools, technologySnapshot: run.technologySnapshot as object[], startedAt: run.startedAt, finishedAt: run.finishedAt, error: run.error });
    };
    let engineKeys: EngineKey[] = [];
    try {
      await this.engineRunRepo.delete({ scanRunId: run.id });
      engineKeys = (run.profile.engineKeys || []).filter((key): key is EngineKey => ALL_ENGINE_KEYS.includes(key as EngineKey));
      if (engineKeys.length) await this.engineRunRepo.save(engineKeys.map((engineKey) => this.engineRunRepo.create({ scanRunId: run.id, engineKey, status: 'queued', details: {} })));
      await checkpoint();
      const asset = await this.asset(run.assetId);
      if (asset.status !== AssetStatus.ACTIVE) throw new Error('Asset suspended before scan started');
      const allowedOrigins = this.zap.settings.allowAllAssets ? [normalizedOrigin(run.targetUrl)] : this.zap.settings.allowedOrigins.map(normalizedOrigin);
      const policy = new ScanPolicy(run.targetUrl, run.profile, allowedOrigins);
      const auth = run.profile.authProfileId ? await this.authSession(asset.id, run.profile.authProfileId, policy) : run.profile.vaultSecretId ? await this.vaultSession(asset.id, run.profile.vaultSecretId, policy) : undefined;
      run.status = 'discovering'; run.startedAt = new Date();
      run.tools = { zap: await this.zap.version(), verdictEngine: '1.0', xssVerifier: 'query-canary-v1' };
      await this.inventory(run, asset);
      await persist();
      const contextId = await this.zap.prepare(policy, controller.signal);
      const crawl = await this.browser.crawl(this.zap.settings.proxyUrl, policy, controller.signal, checkpoint, async (coverage) => { run.coverage = coverage; await persist(); }, auth);
      run.coverage = crawl.coverage; run.tools.chromium = crawl.version;
      if (!crawl.visitedRaw.length) throw new Error('No in-scope page could be loaded; no clean verdict is possible');
      run.status = 'passive'; await persist();
      await this.waitPassive(controller.signal, checkpoint);
      if (run.profile.mode === 'active') {
        if (!this.zap.settings.activeEnabled) throw new Error('Active scanning was disabled before execution');
        run.status = 'active'; await persist();
        for (let index = 0; index < crawl.visitedRaw.length; index++) {
          await checkpoint();
          const id = await this.zap.active(crawl.visitedRaw[index], contextId, run.profile.activeRules, controller.signal);
          while (true) {
            await checkpoint();
            const state = await this.zap.call<{ status: string }>('ascan', 'view', 'status', { scanId: id }, controller.signal);
            const value = Number(state.status);
            if (!Number.isFinite(value)) throw new Error('Invalid ZAP active scan progress');
            run.coverage.activeProgress = Math.round((index + value / 100) / crawl.visitedRaw.length * 100);
            await persist();
            if (value >= 100) break;
            await delay(1000, controller.signal);
          }
        }
        await this.waitPassive(controller.signal, checkpoint);
      }
      run.status = 'evaluating'; await persist();
      for (const proof of crawl.formProofs) {
        run.findings.push({
          key: `browser:sqli:${proof.url}:${proof.parameter}`, kind: 'dast', cveId: null, ruleId: 'cvem-sqli-form-v1',
          title: 'SQL Injection (form authentication bypass)', severity: 'high', verdict: 'confirmed',
          reason: 'The authorized full scan submitted a reviewed SQLi canary to the login form and received an authenticated response.',
          url: redactUrl(proof.url), parameter: proof.parameter, scannerConfidence: 'high', solution: 'Use parameterized queries and server-side input validation.',
          evidence: [{ source: 'browser', observedAt: new Date().toISOString(), requestUrl: redactUrl(proof.url), method: proof.method, canary: proof.canary, observed: proof.observed }],
        });
      }
      const alerts = await this.zap.alerts(controller.signal);
      run.coverage.alertsTruncated = alerts.truncated;
      let proofs = 0;
      const seen = new Set<string>();
      for (const alert of alerts.items) {
        await checkpoint();
        if (!policy.allows(alert.url)) continue;
        const key = createHash('sha256').update(`${alert.pluginId}:${alert.url}:${alert.param || ''}`).digest('hex');
        if (seen.has(key)) continue;
        seen.add(key);
        const evidence = await this.zap.evidence(alert, controller.signal);
        let proof = null;
        if (alert.pluginId === '40012' && proofs < 5) {
          proofs++;
          try { proof = await this.browser.verifyXss(alert, this.zap.settings.proxyUrl, policy, controller.signal); }
          catch { controller.signal.throwIfAborted(); run.warnings.push('An XSS browser verification could not finish; scanner alert remains a candidate.'); }
        }
        const finding = assessZapAlert(alert, evidence, proof);
        finding.key = `zap:${key}`;
        run.findings.push(finding);
        if (seen.size % 10 === 0) await persist();
      }
      await this.finalizeEngineRuns(run, engineKeys);
      await checkpoint();
      run.status = run.coverage.failed.length || run.coverage.pageLimitReached || alerts.truncated ? 'partial' : 'completed';
      run.warnings.push(run.profile.fullScan
        ? 'Full scan submitted only reviewed login/search form actions; destructive forms, authenticated roles, external resources and other POST APIs were not tested. No alerts does not prove the asset is safe.'
        : `${run.profile.authProfileId || run.profile.vaultSecretId ? 'Authenticated session attempted' : 'Anonymous'} GET/HEAD coverage only. Forms, additional roles, external resources and APIs requiring POST were not tested. No alerts does not prove the asset is safe.`);
    } catch (error) {
      const latest = await this.runs.findOneBy({ id: run.id });
      run.status = latest?.cancelRequested || !latest ? 'cancelled' : controller.signal.aborted && run.coverage.visited.length ? 'partial' : 'failed';
      run.error = redactText(controller.signal.aborted ? String(controller.signal.reason?.message || 'Scan interrupted') : error instanceof Error ? error.message : String(error), 500);
      run.warnings.push('Scan did not complete; retained findings do not represent complete coverage.');
      if (engineKeys.length) await this.engineRunRepo.update({ scanRunId: run.id, status: 'queued' }, { status: run.status === 'cancelled' ? 'skipped' : 'failed', reason: run.error });
    } finally {
      clearTimeout(timeout); clearInterval(cancellation);
      try { await this.zap.stopAll(); } catch { run.warnings.push('ZAP cleanup failed. The next job must reset the dedicated daemon before scanning.'); }
      run.finishedAt = new Date();
      await persist();
      this.abort = null;
    }
  }

  private async finalizeEngineRuns(run: ScanRunEntity, engineKeys: EngineKey[]): Promise<void> {
    const isFull = !!run.profile.fullScan;
    const counts = (key: EngineKey) => run.findings.filter((finding) => (key === 'xss' && finding.ruleId === '40012') || (key === 'sqli' && (finding.ruleId === '40018' || finding.ruleId === 'cvem-sqli-form-v1'))).length;
    for (const key of engineKeys) {
      const current = await this.engineRunRepo.findOneBy({ scanRunId: run.id, engineKey: key });
      if (!current) continue;
      const count = counts(key);
      let status: 'completed' | 'skipped' | 'unsupported' = 'completed';
      let reason: string | null = null;
      if (key === 'ddos') { status = 'unsupported'; reason = 'DDoS is never generated by CVEM; use an external authorized load-test evidence source.'; }
      else if (key === 'dos') { status = 'skipped'; reason = 'DoS requires an explicitly selected lab/staging profile and bounded resource telemetry.'; }
      else if (['race_condition', 'idor', 'bola'].includes(key)) { status = 'skipped'; reason = 'Authenticated role/resource fixtures are not configured for this scan.'; }
      else if (key === 'sqli' && !isFull) { status = 'skipped'; reason = 'SQLi form verification requires Full authorized scan.'; }
      await this.engineRunRepo.update(current.id, { status, findingsCount: count, reason, details: { fullScan: isFull, coverage: run.coverage } });
    }
  }

  private async authSession(assetId: number, profileId: string, policy: ScanPolicy) {
    const profile = await this.authProfiles.findOneBy({ id: profileId, assetId, enabled: true });
    if (!profile) throw new BadRequestException('Authenticated profile not found or disabled');
    if (new URL(profile.loginUrl).origin !== policy.origin) throw new BadRequestException('Authenticated profile origin does not match scan scope');
    return { loginUrl: profile.loginUrl, usernameSelector: profile.usernameSelector, passwordSelector: profile.passwordSelector, submitSelector: profile.submitSelector, successSelector: profile.successSelector, username: this.secretBox.decrypt(profile.usernameCiphertext), password: this.secretBox.decrypt(profile.passwordCiphertext) };
  }

  private async vaultSession(assetId: number, secretId: string, policy: ScanPolicy) {
    const secret = await this.vault.findOneBy({ id: secretId, assetId, enabled: true });
    if (!secret) throw new BadRequestException('Vault secret not found or disabled');
    const value = JSON.parse(this.secretBox.decrypt(secret.ciphertext)) as Record<string, any>;
    if (secret.type === 'browser_login') return { loginUrl: value.loginUrl, usernameSelector: value.usernameSelector, passwordSelector: value.passwordSelector, submitSelector: value.submitSelector || null, successSelector: value.successSelector || null, username: value.username, password: value.password };
    if (secret.type === 'browser_script') return { script: Array.isArray(value.steps) ? value.steps : [] };
    if (secret.type === 'cookies') return { cookies: Array.isArray(value.cookies) ? value.cookies : [] };
    if (secret.type === 'headers') return { headers: value.headers && typeof value.headers === 'object' ? value.headers : {} };
    if (secret.type === 'endpoint') {
      const endpoint = new URL(String(value.url));
      if (endpoint.origin !== policy.origin) throw new BadRequestException('Vault token endpoint must use the asset origin');
      const response = await fetch(endpoint, { method: String(value.method || 'POST'), headers: value.headers || {}, body: value.body ? JSON.stringify(value.body) : undefined, signal: AbortSignal.timeout(15_000) });
      if (!response.ok) throw new BadRequestException(`Vault token endpoint returned HTTP ${response.status}`);
      const payload = await response.json() as Record<string, any>;
      const token = String(value.extract || 'access_token').split('.').reduce((current, part) => current?.[part], payload);
      if (!token) throw new BadRequestException('Vault token endpoint did not return the configured token field');
      return { headers: { [String(value.header || 'Authorization')]: String(value.prefix || 'Bearer ') + token } };
    }
    throw new BadRequestException('Unsupported Vault secret type');
  }

  private async waitPassive(signal: AbortSignal, checkpoint: () => Promise<void>) {
    // Two idle observations avoid racing the asynchronous passive scanner queue.
    let idle = 0;
    while (idle < 2) {
      await checkpoint();
      const state = await this.zap.call<{ recordsToScan: string }>('pscan', 'view', 'recordsToScan', {}, signal);
      if (!/^\d+$/.test(String(state.recordsToScan))) throw new Error('Invalid ZAP passive scan progress');
      idle = Number(state.recordsToScan) === 0 ? idle + 1 : 0;
      await delay(800, signal);
    }
  }

  async onModuleDestroy() {
    this.stopping = true;
    this.abort?.abort(new Error('Worker stopping'));
    await this.work;
  }
}

export function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const aborted = () => { clearTimeout(timer); reject(signal.reason); };
    const timer = setTimeout(() => { signal.removeEventListener('abort', aborted); resolve(); }, ms);
    signal.addEventListener('abort', aborted, { once: true });
  });
}
