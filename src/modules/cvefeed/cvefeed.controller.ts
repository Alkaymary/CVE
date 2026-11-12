import {
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  Logger,
  Post,
  Query,
} from '@nestjs/common';
import { IsOptional, Matches } from 'class-validator';
import { RunView, SyncAlreadyRunningError } from '../../core/sync/sync-run.service';
import { CveFeedService, CveFeedStatus } from './cvefeed.service';
import { Permissions } from '../auth/decorators';

class RunDto {
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}( \d{2}:\d{2}:\d{2})?$/)
  from?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}( \d{2}:\d{2}:\d{2})?$/)
  to?: string;
}

@Controller('cvefeed')
export class CveFeedController {
  private readonly logger = new Logger(CveFeedController.name);

  constructor(private readonly cvefeed: CveFeedService) {}

  @Permissions('sync:manage')
  @Post('run')
  @HttpCode(202)
  async run(@Body() dto: RunDto): Promise<{ started: true }> {
    // Courtesy pre-flight only. The atomic claim inside the service is the real
    // guard; this just avoids handing out a 202 for a run already known to conflict.
    if (await this.cvefeed.isRunning()) {
      throw new ConflictException('A cvefeed update is already running');
    }
    this.cvefeed
      .run(dto.from, dto.to)
      .then((result) => this.logger.log(`cvefeed manual run done: ${JSON.stringify(result)}`))
      .catch((error: unknown) => {
        if (error instanceof SyncAlreadyRunningError) {
          return;
        }
        const message = error instanceof Error ? error.message : String(error);
        this.logger.error(`cvefeed manual run failed: ${message}`);
      });
    return { started: true };
  }

  @Permissions('sync:view')
  @Get('status')
  status(): Promise<CveFeedStatus> {
    return this.cvefeed.getStatus();
  }

  /** Recent run history for this source, newest first. */
  @Permissions('sync:view')
  @Get('runs')
  listRuns(@Query('limit') limit?: string): Promise<RunView[]> {
    const parsed = limit === undefined ? undefined : parseInt(limit, 10);
    return this.cvefeed.listRuns(Number.isNaN(parsed as number) ? undefined : parsed);
  }
}