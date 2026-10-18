import { Controller, Get, Query } from '@nestjs/common';
import { PaginatedResult } from '../../common/paginated-result';
import { QueryFindingsDto } from './dto/query-findings.dto';
import { ExposureFindingRow, ExposureService, ExposureSummary } from './exposure.service';

@Controller('exposure')
export class ExposureController {
  constructor(private readonly exposure: ExposureService) {}

  @Get('summary')
  summary(): Promise<ExposureSummary> {
    return this.exposure.summary();
  }

  @Get('findings')
  findings(@Query() query: QueryFindingsDto): Promise<PaginatedResult<ExposureFindingRow>> {
    return this.exposure.findings(query);
  }
}