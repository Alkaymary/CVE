import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NvdPage, NvdQuery } from './nvd.types';

const BASE_URL = 'https://services.nvd.nist.gov/rest/json/cves/2.0';
const MAX_ATTEMPTS = 12;
const RETRYABLE_STATUSES = new Set([403, 429, 503]);

@Injectable()
export class NvdApiClient {
  private readonly logger = new Logger(NvdApiClient.name);
  private lastRequestAt = 0;

  constructor(private readonly config: ConfigService) {}

  async fetchPage(query: NvdQuery): Promise<NvdPage> {
    const delayMs = this.config.get<number>('nvd.delayMs') ?? 6500;
    const timeoutMs = this.config.get<number>('nvd.timeoutMs') ?? 60_000;

    const url = new URL(BASE_URL);
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        url.searchParams.set(key, String(value));
      }
    }

    const headers: Record<string, string> = { Accept: 'application/json' };
    const apiKey = this.config.get<string>('nvd.apiKey');
    if (apiKey) {
      headers.apiKey = apiKey;
    }

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      const wait = delayMs - (Date.now() - this.lastRequestAt);
      if (wait > 0) {
        await this.sleep(wait);
      }

      try {
        const response = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });

        if (RETRYABLE_STATUSES.has(response.status)) {
          const retryAfter = Number(response.headers.get('retry-after')) || 30;
          this.logger.warn(
            `NVD HTTP ${response.status}, retry ${attempt}/${MAX_ATTEMPTS} in ${retryAfter}s`,
          );
          await this.sleep(Math.min(retryAfter, 120) * 1000);
          continue;
        }

        this.lastRequestAt = Date.now();
        if (!response.ok) {
          throw new Error(
            `NVD API error ${response.status}: ${(await response.text()).slice(0, 500)}`,
          );
        }
        return (await response.json()) as NvdPage;
      } catch (error) {
        if (attempt >= MAX_ATTEMPTS) {
          throw error;
        }
        const backoffMs = Math.min(delayMs * 2 * attempt, 60_000);
        this.logger.warn(
          `NVD request failed (${this.errorMessage(error)}), retry ${attempt}/${MAX_ATTEMPTS} in ${backoffMs}ms`,
        );
        await this.sleep(backoffMs);
      }
    }

    throw new Error('NVD API: max retries exceeded');
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}