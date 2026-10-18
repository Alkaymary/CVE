import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { CORPUS_CHANGED, CorpusChangedEvent, DomainEvents } from '../../core/events/domain-events';
import { AssetsService } from './assets.service';

/**
 * Layer 2 listens for corpus changes and re-matches.
 *
 * This is the seam that lets ingestion stay ignorant of assets: Layer 1 publishes
 * an event and never imports anything from Layer 2. Swapping this listener for a
 * queue consumer in Layer 4 does not touch ingestion.
 */
@Injectable()
export class AssetMatchOnCorpusChange implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger(AssetMatchOnCorpusChange.name);
  private unsubscribe: (() => void) | null = null;

  constructor(
    private readonly events: DomainEvents,
    private readonly assets: AssetsService,
  ) {}

  onApplicationBootstrap(): void {
    this.unsubscribe = this.events.on(CORPUS_CHANGED, (event: CorpusChangedEvent) =>
      this.handleCorpusChanged(event),
    );
    this.logger.log('Subscribed to corpus.changed for automatic re-matching');
  }

  onApplicationShutdown(): void {
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  private async handleCorpusChanged(event: CorpusChangedEvent): Promise<void> {
    this.logger.log(
      `Corpus changed via ${event.source} (+${event.processed} CVEs), re-matching assets`,
    );
    const matched = await this.assets.matchAll();
    this.logger.log(`Re-matched ${matched} asset findings`);
  }
}
