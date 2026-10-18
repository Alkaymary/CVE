import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { versionMatches } from '../../common/version.util';
import { TechCriteria } from '../../core/contracts/tech.contracts';
import { AssetEntity, AssetStatus } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity, VulnStatus } from '../../core/entities/asset-vuln.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';

/**
 * Layer 3 data access. Matching only.
 *
 * This deliberately does not extend or reuse `AssetsRepository`. Layer 3 needs to
 * read assets and their techs, but inheriting from Layer 2's repository would also
 * inherit `createAsset`/`updateAsset`/`deleteById` — write access to Layer 2's
 * aggregate from a lower layer, which is the dependency this module exists to undo.
 * Entities live in `core/entities` and are the shared model, so reading them here is
 * not a layering violation; reaching for another layer's *repository class* is.
 */
@Injectable()
export class TechMatchingRepository {
  constructor(
    @InjectRepository(AssetEntity) private readonly assetRepo: Repository<AssetEntity>,
    @InjectRepository(AssetTechEntity) private readonly techRepo: Repository<AssetTechEntity>,
    @InjectRepository(AssetVulnEntity) private readonly assetVulnRepo: Repository<AssetVulnEntity>,
    @InjectRepository(CpeEntity) private readonly cpeRepo: Repository<CpeEntity>,
  ) {}

  findById(id: number): Promise<AssetEntity | null> {
    return this.assetRepo.findOne({ where: { id } });
  }

  findByStatus(status: AssetStatus): Promise<AssetEntity[]> {
    return this.assetRepo.find({ where: { status } });
  }

  findTechs(assetId: number): Promise<AssetTechEntity[]> {
    return this.techRepo.find({ where: { assetId } });
  }

  /**
   * The complete match set for an asset: its own vendor/product/version plus every
   * matchable detected technology. Returned as a deduplicated CVE id list.
   */
  async resolveMatchSet(asset: AssetEntity): Promise<number[]> {
    const criteria: TechCriteria[] = [];
    if (asset.vendor || asset.product) {
      criteria.push({ vendor: asset.vendor, product: asset.product, version: asset.version });
    }
    for (const tech of await this.findTechs(asset.id)) {
      if (!tech.matchable) {
        continue;
      }
      criteria.push({ vendor: tech.vendor, product: tech.product, version: tech.version });
    }

    const ids = new Set<number>();
    for (const item of criteria) {
      for (const id of await this.findMatchingCveIdsFor(item)) {
        ids.add(id);
      }
    }
    return [...ids];
  }

  /**
   * Read-only resolution of one (vendor, product, version) tuple against the CPE
   * corpus. Exposed to Layer 2 so scoring can tell "certain" from "possible"
   * without knowing how version ranges are evaluated.
   */
  async findMatchingCveIdsFor(criteria: TechCriteria): Promise<number[]> {
    if (!criteria.vendor && !criteria.product) {
      return [];
    }
    const qb = this.cpeRepo.createQueryBuilder('cpe').where('cpe.vulnerable = TRUE');

    if (criteria.vendor) {
      qb.andWhere('LOWER(cpe.vendor) = LOWER(:vendor)', { vendor: criteria.vendor });
    }
    if (criteria.product) {
      qb.andWhere('LOWER(cpe.product) = LOWER(:product)', { product: criteria.product });
    }

    const rows = await qb.getMany();
    const ids = new Set<number>();
    for (const row of rows) {
      if (versionMatches(row, criteria.version)) {
        ids.add(row.cveId);
      }
    }
    return [...ids];
  }

  async insertVulns(assetId: number, cveIds: number[]): Promise<void> {
    if (cveIds.length === 0) {
      return;
    }
    const rows = cveIds.map((cveId) =>
      this.assetVulnRepo.create({ assetId, cveId, status: VulnStatus.OPEN }),
    );
    await this.assetVulnRepo
      .createQueryBuilder()
      .insert()
      .values(rows)
      .orIgnore()
      .execute();
  }

  /** Returns how many open findings were removed, so callers can report it. */
  async pruneStaleOpen(assetId: number, keepIds: number[]): Promise<number> {
    const qb = this.assetVulnRepo
      .createQueryBuilder()
      .delete()
      .where('asset_id = :assetId AND status = :status', { assetId, status: VulnStatus.OPEN });
    if (keepIds.length > 0) {
      qb.andWhere('cve_id NOT IN (:...keepIds)', { keepIds });
    }
    const result = await qb.execute();
    return result.affected ?? 0;
  }
}