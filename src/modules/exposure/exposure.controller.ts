import { Controller, Get, Query, Req } from '@nestjs/common';
import { PaginatedResult } from '../../common/paginated-result';
import { QueryFindingsDto } from './dto/query-findings.dto';
import { ExposureFindingRow, ExposureService, ExposureSummary } from './exposure.service';
import { Permissions } from '../auth/decorators';
import { ScopeViewer, UserScopeService } from '../auth/user-scope.service';

type ViewerRequest = { user: ScopeViewer };
@Controller('exposure')
export class ExposureController {
  constructor(
    private readonly exposure: ExposureService,
    private readonly scope: UserScopeService,
  ) {}

  @Permissions('findings:view')
  @Get('summary')
  async summary(@Req() req: ViewerRequest): Promise<ExposureSummary> {
    return this.exposure.summary(await this.scope.allowedAssetIds(req.user), req.user.workspaceId ?? null);
  }

  @Permissions('findings:view')
  @Get('findings')
  async findings(
    @Req() req: ViewerRequest,
    @Query() query: QueryFindingsDto,
  ): Promise<PaginatedResult<ExposureFindingRow>> {
    return this.exposure.findings(query, await this.scope.allowedAssetIds(req.user), req.user.workspaceId ?? null);
  }
}
