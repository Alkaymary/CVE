import { Controller, Get, Param, Query } from '@nestjs/common';
import { PaginatedResult } from '../../common/paginated-result';
import { CveEntity } from '../../core/entities/cve.entity';
import { CvesService, CveStats } from './cves.service';
import { QueryCvesDto } from './dto/query-cves.dto';
import { Permissions } from '../auth/decorators';

@Permissions('cves:view')
@Controller('cves')
export class CvesController {
  constructor(private readonly cves: CvesService) {}

  @Get()
  search(@Query() query: QueryCvesDto): Promise<PaginatedResult<CveEntity>> {
    return this.cves.search(query);
  }

  @Get('stats')
  stats(): Promise<CveStats> {
    return this.cves.stats();
  }

  @Get(':id')
  getById(@Param('id') id: string): Promise<CveEntity> {
    return this.cves.getById(id);
  }
}