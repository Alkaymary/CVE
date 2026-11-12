import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { EntityManager, Repository } from 'typeorm';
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
    @InjectTenantRepository(AssetEntity) private readonly assetRepo: Repository<AssetEntity>,
    @InjectTenantRepository(AssetTechEntity) private readonly techRepo: Repository<AssetTechEntity>,
    @InjectTenantRepository(AssetVulnEntity) private readonly assetVulnRepo: Repository<AssetVulnEntity>,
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
      // NVD CPE vendor/product values are canonical lowercase and the table has
      // a (vendor, product) btree index. LOWER(column) prevents PostgreSQL from
      // using it and turns each tuple lookup into a multi-million-row scan.
      qb.andWhere('cpe.vendor = :vendor', { vendor: criteria.vendor.toLowerCase() });
    }
    if (criteria.product) {
      qb.andWhere('cpe.product = :product', { product: criteria.product.toLowerCase() });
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

  async insertVulns(
    assetId: number,
    cveIds: number[],
    manager?: EntityManager,
  ): Promise<AssetVulnEntity[]> {
    const repo = this.vulnRepository(manager);
    if (cveIds.length === 0) {
      return [];
    }
    const existing = await repo.find({ where: { assetId } });
    const existingIds = new Set(existing.map((row) => row.cveId));
    const newIds = [...new Set(cveIds)].filter((cveId) => !existingIds.has(cveId));
    if (newIds.length === 0) {
      return [];
    }
    const rows = newIds.map((cveId) =>
      repo.create({ assetId, cveId, status: VulnStatus.OPEN }),
    );
    await repo
      .createQueryBuilder()
      .insert()
      .values(rows)
      .orIgnore()
      .execute();
    const current = await repo.find({ where: { assetId } });
    const insertedIds = new Set(newIds);
    return current.filter((row) => insertedIds.has(row.cveId));
  }

  /** Return the exact open findings removed by a successful match. */
  async pruneStaleOpen(
    assetId: number,
    keepIds: number[],
    manager?: EntityManager,
  ): Promise<{ count: number; rows: AssetVulnEntity[] }> {
    const repo = this.vulnRepository(manager);
    const keep = new Set(keepIds);
    const open = await repo.find({ where: { assetId, status: VulnStatus.OPEN } });
    const stale = open.filter((row) => !keep.has(row.cveId));
    const rows: AssetVulnEntity[] = [];
    for (const row of stale) {
      const result = await repo.delete({ id: row.id, status: VulnStatus.OPEN });
      if ((result.affected ?? 0) > 0) {
        rows.push(row);
      }
    }
    return { count: rows.length, rows };
  }

  private vulnRepository(manager?: EntityManager): Repository<AssetVulnEntity> {
    return manager ? manager.getRepository(AssetVulnEntity) : this.assetVulnRepo;
  }
}
