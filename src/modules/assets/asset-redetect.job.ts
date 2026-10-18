import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { AssetsService } from './assets.service';

/**
 * Every 30 minutes, re-detect technologies on all active assets and re-match them.
 *
 * A tick is skipped while the previous pass is still running, so passes never overlap
 * even when detection is slow.
 */
@Injectable()
export class AssetRedetectJob {
  private readonly logger = new Logger(AssetRedetectJob.name);
  private running = false;

  constructor(private readonly assets: AssetsService) {}

  @Cron(CronExpression.EVERY_30_MINUTES)
  async scheduledRedetect(): Promise<void> {
    if (this.running) {
      this.logger.warn('Scheduled re-detect skipped: previous pass is still running');
      return;
    }
    this.running = true;
    const started = Date.now();
    try {
      const { total, processed } = await this.assets.redetectAll();
      const seconds = Math.round((Date.now() - started) / 1000);
      this.logger.log(`Scheduled re-detect: ${processed}/${total} assets in ${seconds}s`);
    } catch (error) {
      this.logger.error(
        `Scheduled re-detect failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      this.running = false;
    }
  }
}
