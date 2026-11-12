import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectTenantRepository } from '../../core/tenancy/tenant-repository';
import { In, Repository } from 'typeorm';
import { parseTechQuery, versionMatches } from '../../common/version.util';
import { AssetVulnEntity, VulnStatus } from '../../core/entities/asset-vuln.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { CveEntity } from '../../core/entities/cve.entity';
import { CveSortField, QueryCvesDto } from './dto/query-cves.dto';

type OrderClause = [string, 'ASC' | 'DESC', 'NULLS FIRST' | 'NULLS LAST'];

const ORDER_BY: Record<CveSortField, OrderClause[]> = {
  risk: [
    ['c.cvssScore', 'DESC', 'NULLS LAST'],
    ['c.modified', 'DESC', 'NULLS LAST'],
  ],
  modified: [['c.modified', 'DESC', 'NULLS LAST']],
  published: [['c.published', 'DESC', 'NULLS LAST']],
};

@Injectable()
export class CvesRepository {
  constructor(
    @InjectRepository(CveEntity) private readonly cveRepo: Repository<CveEntity>,
    @InjectRepository(CpeEntity) private readonly cpeRepo: Repository<CpeEntity>,
    @InjectTenantRepository(AssetVulnEntity) private readonly assetVulnRepo: Repository<AssetVulnEntity>,
  ) {}

  async search(query: QueryCvesDto): Promise<{ items: CveEntity[]; total: number }> {
    const qb = this.cveRepo.createQueryBuilder('c');

    if (query.search) {
      const params: Record<string, unknown> = { search: `%${query.search}%` };
      const conditions = ['c.cveId ILIKE :search', 'c.description ILIKE :search'];
      const { name, version } = parseTechQuery(query.search);
      if (name.length >= 2 && /[a-z]/i.test(name)) {
        const cpeIds = await this.findCveIdsByTechName(name, version);
        if (cpeIds.length > 0 && cpeIds.length <= 20000) {
          conditions.push('c.id IN (:...cpeIds)');
          params.cpeIds = cpeIds;
        }
      }
      qb.andWhere(`(${conditions.join(' OR ')})`, params);
    }
    if (query.severity) {
      qb.andWhere('c.severity = :severity', { severity: query.severity });
    }
    if (query.year) {
      qb.andWhere('c.year = :year', { year: query.year });
    }
    if (query.publishedAfter) {
      qb.andWhere('c.published >= :publishedAfter', { publishedAfter: new Date(query.publishedAfter) });
    }
    if (query.modifiedAfter) {
      qb.andWhere('c.modified >= :modifiedAfter', { modifiedAfter: new Date(query.modifiedAfter) });
    }
    if (query.vendor || query.product) {
      const conditions: string[] = [];
      const params: Record<string, string> = {};
      if (query.vendor) {
        conditions.push('cpe.vendor ILIKE :vendor');
        params.vendor = query.vendor;
      }
      if (query.product) {
        conditions.push('cpe.product ILIKE :product');
        params.product = query.product;
      }
      qb.andWhere(`c.id IN (SELECT cpe.cve_id FROM cpes cpe WHERE ${conditions.join(' AND ')})`);
      qb.setParameters(params);
    }

    const total = await qb.getCount();
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;

    const clauses = ORDER_BY[query.sort ?? 'risk'];
    clauses.forEach(([column, direction, nulls], index) => {
      if (index === 0) {
        qb.orderBy(column, direction, nulls);
      } else {
        qb.addOrderBy(column, direction, nulls);
      }
    });
    qb.skip((page - 1) * pageSize).take(pageSize);

    const items = await qb.getMany();
    await this.attachCpes(items);
    return { items, total };
  }

  private async findCveIdsByTechName(name: string, version: string | null): Promise<number[]> {
    const like = `%${name.toLowerCase()}%`;
    const compact = `%${name.toLowerCase().replace(/[^a-z0-9]+/g, '')}%`;
    const rows = await this.cpeRepo
      .createQueryBuilder('cpe')
      .where('cpe.vulnerable = TRUE')
      .andWhere(
        "(LOWER(cpe.vendor) LIKE :like OR LOWER(cpe.product) LIKE :like " +
          "OR REPLACE(LOWER(cpe.vendor),'.','') LIKE :compact " +
          "OR REPLACE(LOWER(cpe.product),'.','') LIKE :compact)",
        { like, compact },
      )
      .getMany();

    const ids = new Set<number>();
    for (const row of rows) {
      if (versionMatches(row, version)) {
        ids.add(row.cveId);
      }
    }
    return [...ids];
  }

  private async attachCpes(items: CveEntity[]): Promise<void> {
    if (items.length === 0) {
      return;
    }
    const ids = items.map((item) => item.id);
    const cpes = await this.cpeRepo.find({ where: { cveId: In(ids) } });
    const byCve = new Map<number, CpeEntity[]>();
    for (const cpe of cpes) {
      const bucket = byCve.get(cpe.cveId);
      if (bucket) {
        bucket.push(cpe);
      } else {
        byCve.set(cpe.cveId, [cpe]);
      }
    }
    for (const item of items) {
      item.cpes = byCve.get(item.id) ?? [];
    }
  }

  findById(cveId: string): Promise<CveEntity | null> {
    return this.cveRepo.findOne({
      where: { cveId },
      relations: { cpes: true, references: true },
    });
  }

  countAll(): Promise<number> {
    return this.cveRepo.count();
  }

  async countBySeverity(): Promise<Record<string, number>> {
    const rows = await this.cveRepo
      .createQueryBuilder('c')
      .select('c.severity', 'severity')
      .addSelect('COUNT(*)', 'count')
      .where('c.severity IS NOT NULL')
      .groupBy('c.severity')
      .getRawMany<{ severity: string; count: string }>();
    return Object.fromEntries(rows.map((row) => [row.severity, Number(row.count)]));
  }

  countAssetVulnsByStatus(status: VulnStatus): Promise<number> {
    return this.assetVulnRepo.count({ where: { status } });
  }
}