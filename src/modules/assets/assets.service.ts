import { Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import {
  MatchResult,
  TECH_DETECTOR,
  TECH_MATCHER,
  TechDetector,
  TechMatcher,
} from '../../core/contracts/tech.contracts';
import { AssetEntity, AssetStatus } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity, VulnStatus } from '../../core/entities/asset-vuln.entity';
import { AssetsRepository } from './assets.repository';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { UpdateAssetVulnDto } from './dto/update-asset-vuln.dto';
import { UpdateTechDto } from './dto/update-tech.dto';

export interface AssetVulnGroup {
  label: string;
  version: string | null;
  confidence: string | null;
  techId: number | null;
  vulns: AssetVulnEntity[];
}

export interface AssetAssessment {
  score: number;
  level: 'none' | 'low' | 'medium' | 'high' | 'critical';
  certainOpen: number;
  possibleOpen: number;
  bySeverity: { critical: number; high: number; medium: number; low: number };
}

export type AssetWithVulns = AssetEntity & {
  vulns: AssetVulnEntity[];
  techs: AssetTechEntity[];
  groups: AssetVulnGroup[];
  assessment: AssetAssessment;
};

export type AssetWithAssessment = AssetEntity & { assessment: AssetAssessment; techs: AssetTechEntity[] };

const SEVERITY_WEIGHT: Record<string, number> = {
  CRITICAL: 10,
  HIGH: 7,
  MEDIUM: 4,
  LOW: 1,
  NONE: 0,
};

function levelFromScore(score: number): AssetAssessment['level'] {
  if (score >= 40) return 'critical';
  if (score >= 20) return 'high';
  if (score >= 8) return 'medium';
  if (score > 0) return 'low';
  return 'none';
}

/**
 * Layer 2: asset lifecycle and composition.
 *
 * This service holds no detection rules and no matching rules. It sequences the
 * two through the Layer 3 contracts, and owns what happens to an asset's state.
 * A suspended asset is inert: it keeps its findings, it is still readable, and
 * neither matching nor exposure touches it.
 */
@Injectable()
export class AssetsService {
  private readonly logger = new Logger(AssetsService.name);

  constructor(
    private readonly assets: AssetsRepository,
    @Inject(TECH_DETECTOR) private readonly techDetect: TechDetector,
    @Inject(TECH_MATCHER) private readonly matcher: TechMatcher,
  ) {}

  async create(dto: CreateAssetDto): Promise<AssetEntity> {
    const asset = await this.assets.createAsset(dto);
    if (dto.url) {
      // detectExisting runs detection then matching. Detection alone would leave
      // a URL-created asset unmatched until someone hit /match by hand.
      await this.detectExisting(asset.id);
    } else {
      await this.runMatch(asset.id);
    }
    return asset;
  }

  list(): Promise<AssetWithAssessment[]> {
    return this.listWithAssessment();
  }

  async listWithAssessment(): Promise<AssetWithAssessment[]> {
    const assets = await this.assets.findAll();
    const result: AssetWithAssessment[] = [];
    for (const asset of assets) {
      const [vulns, techs] = await Promise.all([
        this.assets.findVulns(asset.id),
        this.assets.findTechs(asset.id),
      ]);
      result.push({ ...asset, techs, assessment: await this.computeAssessment(asset, vulns, techs) });
    }
    return result;
  }

  async getWithVulns(id: number): Promise<AssetWithVulns> {
    const asset = await this.assets.findById(id);
    if (!asset) {
      throw new NotFoundException(`Asset ${id} not found`);
    }
    const [vulns, techs] = await Promise.all([this.assets.findVulns(id), this.assets.findTechs(id)]);
    const [groups, assessment] = await Promise.all([
      this.buildGroups(asset, vulns, techs),
      this.computeAssessment(asset, vulns, techs),
    ]);
    return { ...asset, vulns, techs, groups, assessment };
  }

  /**
   * A suspended asset scores 0 by definition — it is out of scope, not clean.
   * Reporting its real score would keep a decommissioned asset in the risk
   * ranking forever.
   */
  private async computeAssessment(
    asset: AssetEntity,
    vulns: AssetVulnEntity[],
    techs: AssetTechEntity[],
  ): Promise<AssetAssessment> {
    const empty: AssetAssessment = {
      score: 0,
      level: 'none',
      certainOpen: 0,
      possibleOpen: 0,
      bySeverity: { critical: 0, high: 0, medium: 0, low: 0 },
    };
    if (asset.status !== AssetStatus.ACTIVE) {
      return empty;
    }

    const certainCveIds = new Set<number>();
    for (const tech of techs) {
      if (!tech.matchable || !tech.version) {
        continue;
      }
      const ids = await this.matcher.findMatchingCveIdsFor({
        vendor: tech.vendor,
        product: tech.product,
        version: tech.version,
      });
      ids.forEach((id) => certainCveIds.add(id));
    }
    if ((asset.vendor || asset.product) && asset.version) {
      const ids = await this.matcher.findMatchingCveIdsFor({
        vendor: asset.vendor,
        product: asset.product,
        version: asset.version,
      });
      ids.forEach((id) => certainCveIds.add(id));
    }

    const active = vulns.filter((vuln) => vuln.status === VulnStatus.OPEN || vuln.status === VulnStatus.TRIAGED);
    let score = 0;
    let certainOpen = 0;
    let possibleOpen = 0;
    const bySeverity = { critical: 0, high: 0, medium: 0, low: 0 };

    for (const vuln of active) {
      const severity = vuln.cve?.severity?.toUpperCase() ?? 'NONE';
      if (certainCveIds.has(vuln.cveId)) {
        certainOpen += 1;
        score += SEVERITY_WEIGHT[severity] ?? 0;
        if (severity === 'CRITICAL') bySeverity.critical += 1;
        else if (severity === 'HIGH') bySeverity.high += 1;
        else if (severity === 'MEDIUM') bySeverity.medium += 1;
        else if (severity === 'LOW') bySeverity.low += 1;
      } else {
        possibleOpen += 1;
      }
    }

    return { score, level: levelFromScore(score), certainOpen, possibleOpen, bySeverity };
  }

  private async buildGroups(
    asset: AssetEntity,
    vulns: AssetVulnEntity[],
    techs: AssetTechEntity[],
  ): Promise<AssetVulnGroup[]> {
    const groups: AssetVulnGroup[] = [];
    const claimed = new Set<number>();

    for (const tech of techs) {
      if (!tech.matchable) {
        continue;
      }
      const ids = new Set(
        await this.matcher.findMatchingCveIdsFor({
          vendor: tech.vendor,
          product: tech.product,
          version: tech.version,
        }),
      );
      const groupVulns = vulns.filter((vuln) => ids.has(vuln.cveId) && !claimed.has(vuln.id));
      groupVulns.forEach((vuln) => claimed.add(vuln.id));
      if (groupVulns.length > 0) {
        groups.push({
          label: tech.name,
          version: tech.version,
          confidence: tech.confidence,
          techId: tech.id,
          vulns: groupVulns,
        });
      }
    }

    if (asset.vendor || asset.product) {
      const ids = new Set(
        await this.matcher.findMatchingCveIdsFor({
          vendor: asset.vendor,
          product: asset.product,
          version: asset.version,
        }),
      );
      const manualVulns = vulns.filter((vuln) => ids.has(vuln.cveId) && !claimed.has(vuln.id));
      manualVulns.forEach((vuln) => claimed.add(vuln.id));
      if (manualVulns.length > 0) {
        groups.push({
          label: `${asset.vendor ?? ''}${asset.vendor && asset.product ? ':' : ''}${asset.product ?? ''}`,
          version: asset.version,
          confidence: null,
          techId: null,
          vulns: manualVulns,
        });
      }
    }

    const leftovers = vulns.filter((vuln) => !claimed.has(vuln.id));
    if (leftovers.length > 0) {
      groups.push({ label: '', version: null, confidence: null, techId: null, vulns: leftovers });
    }
    return groups;
  }

  async remove(id: number): Promise<void> {
    const deleted = await this.assets.deleteById(id);
    if (!deleted) {
      throw new NotFoundException(`Asset ${id} not found`);
    }
  }

  /**
   * Resuming re-runs matching, because the corpus grew while the asset was out
   * of scope and its findings were deliberately left alone.
   */
  async update(id: number, dto: UpdateAssetDto): Promise<AssetEntity> {
    const current = await this.assets.findById(id);
    if (!current) {
      throw new NotFoundException(`Asset ${id} not found`);
    }

    const resumed = dto.status === AssetStatus.ACTIVE && current.status !== AssetStatus.ACTIVE;
    const updated = await this.assets.updateAsset(id, dto);
    if (!updated) {
      throw new NotFoundException(`Asset ${id} not found`);
    }

    if (resumed) {
      this.logger.log(`Asset ${id} resumed, re-running match`);
      await this.runMatch(id);
    }
    return updated;
  }

  async suspend(id: number): Promise<AssetEntity> {
    return this.setStatus(id, AssetStatus.SUSPENDED);
  }

  async resume(id: number): Promise<AssetEntity> {
    return this.setStatus(id, AssetStatus.ACTIVE);
  }

  private async setStatus(id: number, status: AssetStatus): Promise<AssetEntity> {
    const changed = await this.assets.setStatus(id, status);
    if (!changed) {
      throw new NotFoundException(`Asset ${id} not found`);
    }
    const asset = await this.assets.findById(id);
    if (!asset) {
      throw new NotFoundException(`Asset ${id} not found`);
    }
    if (status === AssetStatus.ACTIVE) {
      await this.runMatch(id);
    }
    return asset;
  }

  async updateVuln(id: number, dto: UpdateAssetVulnDto): Promise<AssetVulnEntity> {
    const row = await this.assets.findVulnById(id);
    if (!row) {
      throw new NotFoundException(`Asset vulnerability ${id} not found`);
    }
    if (dto.status !== undefined) {
      row.status = dto.status;
    }
    if (dto.notes !== undefined) {
      row.notes = dto.notes;
    }
    return this.assets.saveVuln(row);
  }

  async rematch(id: number): Promise<{ matched: number }> {
    const result = await this.runMatch(id);
    return { matched: result.cveIds.length };
  }

  async updateTech(
    assetId: number,
    techId: number,
    dto: UpdateTechDto,
  ): Promise<{ tech: AssetTechEntity; matched: number }> {
    const tech = await this.assets.findTechById(techId);
    if (!tech || tech.assetId !== assetId) {
      throw new NotFoundException(`Technology ${techId} not found on asset ${assetId}`);
    }
    if (dto.version !== undefined) {
      const version = dto.version.trim() === '' ? null : dto.version.trim();
      await this.assets.updateTechVersion(techId, version);
      tech.version = version;
    }
    const result = await this.runMatch(assetId);
    return { tech, matched: result.cveIds.length };
  }

  async detectExisting(id: number): Promise<{ techs: AssetTechEntity[]; matched: number }> {
    const asset = await this.assets.findById(id);
    if (!asset) {
      throw new NotFoundException(`Asset ${id} not found`);
    }
    if (!asset.url) {
      throw new NotFoundException('Asset has no URL to detect');
    }
    const techs = await this.detectAndMatch(asset.id, asset.url);
    const result = await this.runMatch(asset.id);
    return { techs, matched: result.cveIds.length };
  }

  /**
   * Re-detect technologies on every active asset that has a URL, then re-match it.
   *
   * Sequential on purpose: each detection can drive a browser, so running them in
   * parallel would spike memory and hit the targets all at once. A failure on one
   * asset is logged and does not stop the pass.
   */
  async redetectAll(): Promise<{ total: number; processed: number }> {
    const assets = await this.assets.findByStatus(AssetStatus.ACTIVE);
    let total = 0;
    let processed = 0;
    for (const asset of assets) {
      if (!asset.url) continue;
      total += 1;
      try {
        await this.detectAndMatch(asset.id, asset.url);
        await this.runMatch(asset.id);
        processed += 1;
      } catch (error) {
        this.logger.warn(`Re-detect failed for asset ${asset.id}: ${this.errorMessage(error)}`);
      }
    }
    return { total, processed };
  }

  /**
   * Re-match every active asset. Returns the CVE count for backward
   * compatibility with the old numeric contract.
   */
  async matchAll(): Promise<number> {
    const assets = await this.assets.findByStatus(AssetStatus.ACTIVE);
    let total = 0;
    for (const asset of assets) {
      const result = await this.runMatch(asset.id);
      total += result.cveIds.length;
    }
    return total;
  }

  private async runMatch(assetId: number): Promise<MatchResult> {
    const result = await this.matcher.matchAsset(assetId);
    if (result.skipped && result.reason) {
      this.logger.warn(`Match skipped for asset ${assetId}: ${result.reason}`);
    }
    return result;
  }

  private async detectAndMatch(assetId: number, url: string): Promise<AssetTechEntity[]> {
    try {
      const detected = await this.techDetect.detect(url);
      const techs = await this.assets.replaceTechs(assetId, detected);
      this.logger.log(
        `Detected ${techs.length} technologies for asset ${assetId}: ${techs
          .map((tech) => `${tech.name}${tech.version ? ` ${tech.version}` : ''}`)
          .join(', ')}`,
      );
      return techs;
    } catch (error) {
      // A failed detection must not wipe the previous tech list, and must not
      // be read as "no technologies". Existing findings stay as they are.
      this.logger.warn(`Tech detection failed for asset ${assetId}: ${this.errorMessage(error)}`);
      return this.assets.findTechs(assetId);
    }
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
