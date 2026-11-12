import { Inject, Injectable, Logger, Optional } from '@nestjs/common';

/** One entry from Red Hat's `securitydata/cve.json` feed. */
export interface RedHatCve {
  CVE: string;
  severity?: string | null;
  public_date?: string | null;
  bugzilla?: string | null;
  bugzilla_description?: string | null;
  CWE?: string | null;
  cvss3_score?: string | null;
  cvss3_scoring_vector?: string | null;
  cvss_score?: string | null;
  cvss_scoring_vector?: string | null;
  resource_url?: string | null;
  advisories?: string[];
}

/** Injection token for {@link RedHatClientOptions}, for tests and tuning. */
export const REDHAT_CLIENT_OPTIONS = 'REDHAT_CLIENT_OPTIONS';

export interface RedHatClientOptions {
  baseUrl?: string;
  timeoutMs?: number;
  maxAttempts?: number;
}

const DEFAULT_BASE_URL = 'https://access.redhat.com/hydra/rest/securitydata/cve.json';

@Injectable()
export class RedHatClient {
  private readonly logger = new Logger(RedHatClient.name);

  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly maxAttempts: number;

  constructor(
    @Optional() @Inject(REDHAT_CLIENT_OPTIONS) options: RedHatClientOptions = {},
  ) {
    this.baseUrl = options.baseUrl ?? DEFAULT_BASE_URL;
    this.timeoutMs = options.timeoutMs ?? 120_000;
    this.maxAttempts = options.maxAttempts ?? 5;
  }

  /**
   * Fetch every CVE whose `public_date` falls in `[after, before]`.
   *
   * The feed returns a single JSON array (no pagination), so this is one request
   * per window. A narrow window is cheap; the caller owns the window split.
   */
  async fetchRange(
    after: string,
    before: string,
  ): Promise<RedHatCve[]> {
    const url = new URL(this.baseUrl);
    url.searchParams.set('after', after);
    url.searchParams.set('before', before);

    for (let attempt = 1; attempt <= this.maxAttempts; attempt += 1) {
      try {
        const response = await fetch(url, {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(this.timeoutMs),
        });
        if (!response.ok) {
          throw new Error(
            `Red Hat API error ${response.status}: ${(await response.text()).slice(0, 500)}`,
          );
        }
        const body = (await response.json()) as unknown;
        if (!Array.isArray(body)) {
          throw new Error('Red Hat API returned a non-array response');
        }
        return body as RedHatCve[];
      } catch (error) {
        if (attempt >= this.maxAttempts) {
          throw error;
        }
        const backoffMs = Math.min(2 ** attempt * 1_000, 30_000);
        this.logger.warn(
          `Red Hat request failed (${this.errorMessage(error)}), retry ${attempt}/${this.maxAttempts} in ${backoffMs}ms`,
        );
        await this.sleep(backoffMs);
      }
    }

    throw new Error('Red Hat API: max retries exceeded');
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}
