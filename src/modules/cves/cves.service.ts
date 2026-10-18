import { Injectable, NotFoundException } from '@nestjs/common';
import { PaginatedResult } from '../../common/paginated-result';
import { VulnStatus } from '../../core/entities/asset-vuln.entity';
import { CveEntity } from '../../core/entities/cve.entity';
import { CvesRepository } from './cves.repository';
import { QueryCvesDto } from './dto/query-cves.dto';

export interface CveStats {
  total: number;
  bySeverity: Record<string, number>;
  openVulns: number;
  triagedVulns: number;
}

@Injectable()
export class CvesService {
  constructor(private readonly cves: CvesRepository) {}

  async search(query: QueryCvesDto): Promise<PaginatedResult<CveEntity>> {
    const { items, total } = await this.cves.search(query);
    return { items, total, page: query.page ?? 1, pageSize: query.pageSize ?? 20 };
  }

  async getById(cveId: string): Promise<CveEntity> {
    const cve = await this.cves.findById(cveId.toUpperCase());
    if (!cve) {
      throw new NotFoundException(`CVE ${cveId} not found`);
    }
    return cve;
  }

  async stats(): Promise<CveStats> {
    const [total, bySeverity, openVulns, triagedVulns] = await Promise.all([
      this.cves.countAll(),
      this.cves.countBySeverity(),
      this.cves.countAssetVulnsByStatus(VulnStatus.OPEN),
      this.cves.countAssetVulnsByStatus(VulnStatus.TRIAGED),
    ]);
    return { total, bySeverity, openVulns, triagedVulns };
  }
}