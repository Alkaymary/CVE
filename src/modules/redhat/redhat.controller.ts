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
import { RedHatService, RedHatStatus } from './redhat.service';
import { Permissions } from '../auth/decorators';

class RunDto {
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  from?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  to?: string;
}

@Controller('redhat')
export class RedHatController {
  private readonly logger = new Logger(RedHatController.name);

  constructor(private readonly redhat: RedHatService) {}

  @Permissions('sync:manage')
  @Post('run')
  @HttpCode(202)
  async run(@Body() dto: RunDto): Promise<{ started: true }> {
    // Courtesy pre-flight only; the atomic ledger claim is the real guard.
    if (await this.redhat.isRunning()) {
      throw new ConflictException('A Red Hat sync is already running');
    }
    this.redhat
      .run(dto.from, dto.to)
      .then((result) => this.logger.log(`redhat manual run done: ${JSON.stringify(result)}`))
      .catch((error: unknown) => {
        if (error instanceof SyncAlreadyRunningError) {
          return;
        }
        const message = error instanceof Error ? error.message : String(error);
        this.logger.error(`redhat manual run failed: ${message}`);
      });
    return { started: true };
  }

  @Permissions('sync:view')
  @Get('status')
  status(): Promise<RedHatStatus> {
    return this.redhat.getStatus();
  }

  @Permissions('sync:view')
  @Get('runs')
  listRuns(@Query('limit') limit?: string): Promise<RunView[]> {
    const parsed = limit === undefined ? undefined : parseInt(limit, 10);
    return this.redhat.listRuns(Number.isNaN(parsed as number) ? undefined : parsed);
  }
}
