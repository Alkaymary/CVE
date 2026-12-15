import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { BillingService } from './billing.service';

/**
 * Daily lifecycle pass for subscriptions. It only performs transitions the state
 * machine allows (trial → canceled, active → past_due, past_due → canceled), so a
 * manual change an operator made during the day is never overwritten.
 */
@Injectable()
export class BillingScheduler {
  private readonly logger = new Logger(BillingScheduler.name);

  constructor(private readonly billing: BillingService) {}

  @Cron('30 2 * * *', { timeZone: 'UTC' })
  async settle(): Promise<void> {
    try {
      const result = await this.billing.settle();
      if (result.trialsExpired || result.pastDue || result.canceled) {
        this.logger.log(
          `billing settle: ${result.trialsExpired} trial(s) expired, ` +
            `${result.pastDue} past_due, ${result.canceled} canceled`,
        );
      }
    } catch (error) {
      this.logger.error(
        `billing settle failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
