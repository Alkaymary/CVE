import { Controller, Get, Header } from '@nestjs/common';
import { Public } from '../auth/decorators';
import { MetricsService, renderPrometheus } from './metrics.service';

/**
 * Prometheus scrape endpoint.
 *
 * `@Public()` because a scraper has no bearer token, exactly like the health
 * probes. The body only contains process and backlog gauges — no configuration,
 * no tenant data, no version strings.
 */
@Controller('metrics')
export class MetricsController {
  constructor(private readonly metrics: MetricsService) {}

  @Public()
  @Get()
  @Header('Content-Type', 'text/plain; version=0.0.4; charset=utf-8')
  @Header('Cache-Control', 'no-store')
  async scrape(): Promise<string> {
    return renderPrometheus(await this.metrics.snapshot());
  }
}
