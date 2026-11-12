import {
  ConflictException,
  Controller,
  Get,
  HttpCode,
  Logger,
  Post,
  Query,
} from '@nestjs/common';
import { Body } from '@nestjs/common';
import { BackfillDto } from './dto/backfill.dto';
import { NvdSyncService, SyncStatus } from './nvd-sync.service';
import { RunView, SyncAlreadyRunningError } from '../../core/sync/sync-run.service';
import { Permissions } from '../auth/decorators';

@Controller('sync')
export class NvdController {
  private readonly logger = new Logger(NvdController.name);

  constructor(private readonly sync: NvdSyncService) {}

  @Permissions('sync:manage')
  @Post('run')
  @HttpCode(202)
  async runIncremental(): Promise<{ started: true }> {
    await this.assertIdle();
    this.track(this.sync.runIncremental());
    return { started: true };
  }

  @Permissions('sync:manage')
  @Post('backfill')
  @HttpCode(202)
  async runBackfill(@Body() dto: BackfillDto): Promise<{ started: true }> {
    await this.assertIdle();
    this.track(this.sync.runBackfill(dto.from ? new Date(dto.from) : undefined, dto.to ? new Date(dto.to) : undefined));
    return { started: true };
  }

  @Permissions('sync:view')
  @Get('status')
  getStatus(): Promise<SyncStatus> {
    return this.sync.getStatus();
  }

  /** Recent run history for this source, newest first. */
  @Permissions('sync:view')
  @Get('runs')
  listRuns(@Query('limit') limit?: string): Promise<RunView[]> {
    const parsed = limit === undefined ? undefined : parseInt(limit, 10);
    return this.sync.listRuns(Number.isNaN(parsed as number) ? undefined : parsed);
  }

  /**
   * Fail fast for a caller who is already syncing, so they get a 409 instead of a
   * 202 for a run that is guaranteed to be rejected. This is only a courtesy: the
   * authoritative check is the ledger claim inside the service, which is atomic. A
   * race between this read and the claim resolves at the claim, not here.
   */
  private async assertIdle(): Promise<void> {
    if (await this.sync.isRunning()) {
      throw new ConflictException('An NVD sync is already running');
    }
  }

  /**
   * Fire-and-forget by design: a full backfill runs for hours, so the request must
   * not wait on it. The ledger is the progress channel — poll /api/sync/status or
   * /api/sync/runs. Failures are recorded in the ledger, and logged here for the
   * case where the ledger itself is what broke.
   */
  private track(job: Promise<unknown>): void {
    void job.catch((error: unknown) => {
      if (error instanceof SyncAlreadyRunningError) {
        return;
      }
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`NVD sync job failed: ${message}`);
    });
  }
}