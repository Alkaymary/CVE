import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { promises as dns } from 'node:dns';
import type { ClientRequest } from 'node:http';
import type { LookupAddress, LookupOptions } from 'node:dns';
import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import type { DeliveryDestination, DeliveryRequest, DeliveryResult } from './delivery-destination';
import {
  DEFAULT_URL_POLICY,
  WEBHOOK_URL_POLICY,
  WebhookUrlError,
  assertResolvablePublicHost,
  assertWebhookUrl,
  type UrlPolicy,
} from './webhook-url';
import {
  ATTEMPT_HEADER,
  EVENT_ID_HEADER,
  EVENT_TYPE_HEADER,
  SIGNATURE_HEADER,
  parseRetryAfterSeconds,
} from './webhook-signing';

/** Injection token for the HTTP client, so tests can supply a stub. */
export const FETCH = Symbol('FETCH');

/**
 * Built on `node:http`/`node:https` rather than `fetch`.
 *
 * `fetch` resolves DNS inside undici and offers no way to supply a guarded lookup, so the
 * address it dials could never be validated against the address it was given — which is
 * exactly the gap a rebinding attack uses. The explicit client below can, because the
 * lookup it uses is ours.
 */
export interface WebhookHttpOptions extends UrlPolicy {}

/**
 * Generic HTTP webhook transport.
 *
 * This is deliberately not a Tenable integration, or a Splunk integration. It POSTs a
 * signed JSON document to whatever URL a subscriber registered, which means the same
 * code path serves every future integration — including ones nobody has asked for yet.
 *
 * Two properties are enforced here rather than left to the operator's good judgement.
 *
 * Redirects are not followed. A 30x from a webhook endpoint is far more likely to be a
 * captive portal, a login redirect, or a misconfigured host than a legitimate handoff,
 * and following it would forward a signed payload to whatever host the redirect names.
 * That would hand the receiver's payload — and the fact of our signature — to a third
 * party we never authenticated.
 *
 * The destination must resolve to a public address. This is checked inside the DNS lookup
 * the socket itself uses, so the address validated is the address connected to. A check at
 * registration time alone would be defeated by a hostname that resolves differently at
 * delivery time, which is the standard DNS-rebinding SSRF technique. That is also why this
 * uses `node:http` rather than `fetch`: global fetch offers no way to supply a guarded
 * lookup, so its own resolution could never be validated against the address it dials.
 */
@Injectable()
export class HttpWebhookDestination implements DeliveryDestination {
  readonly kind = 'http-webhook';
  private readonly logger = new Logger(HttpWebhookDestination.name);

  /**
   * No client is injected in production; the guarded `node:http` path is used instead.
   *
   * The token exists so a test can drive the transport without a network. It is never
   * populated from configuration, because a swapped-in client would also bypass the
   * connect-time address check that the whole SSRF defence rests on.
   */
  constructor(
    @Optional() @Inject(FETCH) private readonly fetchImpl: typeof fetch | undefined,
    @Optional()
    @Inject(WEBHOOK_URL_POLICY)
    private readonly policy: UrlPolicy = DEFAULT_URL_POLICY,
  ) {}

  async deliver(request: DeliveryRequest): Promise<DeliveryResult> {
    // Reject at delivery time as well as registration time: the same URL may have been
    // saved under a laxer policy, or the host may have started resolving internally.
    let target: URL;
    try {
      target = assertWebhookUrl(request.url, this.policy);
    } catch (error) {
      return {
        ok: false,
        status: null,
        retryAfterMs: null,
        detail: error instanceof WebhookUrlError ? error.message : `invalid url: ${request.url}`,
        permanent: true,
      };
    }

    if (this.fetchImpl) {
      return this.deliverWithFetch(request);
    }
    return this.deliverWithNodeHttp(request, target);
  }

  /**
   * Fetch-based path, retained for tests that inject a stub client.
   *
   * Guarding cannot happen inside a stubbed client's resolution, which is exactly why a
   * stub is only ever supplied by a test — never by configuration at runtime.
   */
  private async deliverWithFetch(request: DeliveryRequest): Promise<DeliveryResult> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), request.timeoutMs);
    try {
      const response = await this.fetchImpl!(request.url, {
        method: 'POST',
        redirect: 'manual',
        signal: controller.signal,
        headers: this.headersFor(request),
        body: request.body,
      });

      const ok = response.status >= 200 && response.status < 300;
      const detail = ok ? null : await this.summarise(response.status, () => response.text());
      return {
        ok,
        status: response.status,
        retryAfterMs: parseRetryAfterSeconds(response.headers.get('retry-after')),
        detail,
        permanent: !ok && isPermanentStatus(response.status),
      };
    } catch (error) {
      const aborted = error instanceof Error && error.name === 'AbortError';
      // Transport failures are retried: DNS blips, refused connections, TLS resets and
      // timeouts are exactly the transient conditions a backoff exists for.
      return {
        ok: false,
        status: null,
        retryAfterMs: null,
        detail: aborted
          ? `timeout after ${request.timeoutMs}ms`
          : `transport error: ${error instanceof Error ? error.message : String(error)}`,
      };
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * The production path: `node:http`/`node:https` with a guarded DNS lookup.
   *
   * The lookup is synchronous by contract, so the address check has to be too. Resolution
   * is performed up-front with `dns.lookup({ all: true })` and the validated result is
   * handed to the socket; a rejection surfaces as a transport error and the message is
   * marked permanent so it does not burn its retry budget on a policy decision.
   */
  private async deliverWithNodeHttp(
    request: DeliveryRequest,
    target: URL,
  ): Promise<DeliveryResult> {
    try {
      // `verbatim: true` keeps the resolver's own ordering instead of letting the platform
      // prefer IPv4, so a host that publishes both families is contacted as its operator
      // intended. `all: true` is what makes validation see every answer rather than one.
      const addresses = (await dns.lookup(target.hostname, {
        all: true,
        verbatim: true,
      } as LookupOptions)) as LookupAddress[];
      await assertResolvablePublicHost(
        target.hostname,
        async () => addresses as unknown as Array<{ address: string }>,
        this.policy,
      );
      return await this.post(request, target, addresses);
    } catch (error) {
      if (error instanceof WebhookUrlError) {
        // A policy refusal is not a receiver's fault and will not change on retry.
        this.logger.warn(`Refusing webhook delivery to ${target.hostname}: ${error.message}`);
        return { ok: false, status: null, retryAfterMs: null, detail: error.message, permanent: true };
      }
      return {
        ok: false,
        status: null,
        retryAfterMs: null,
        detail: `transport error: ${error instanceof Error ? error.message : String(error)}`,
      };
    }
  }

  private post(
    request: DeliveryRequest,
    target: URL,
    addresses: LookupAddress[],
  ): Promise<DeliveryResult> {
    const isHttps = target.protocol === 'https:';
    const send = isHttps ? httpsRequest : httpRequest;
    const body = Buffer.from(request.body, 'utf8');

    return new Promise<DeliveryResult>((resolve) => {
      let settled = false;
      let client: ClientRequest | undefined;
      const finish = (result: DeliveryResult): void => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(result);
      };

      // `client` is declared before the timer on purpose. The timeout handler runs from a
      // task that knows nothing about this closure's initialisation order, so referencing
      // a `const` declared below it throws a TDZ ReferenceError — which escapes as an
      // uncaught exception and takes the whole process down instead of failing one message.
      const timer = setTimeout(() => {
        client?.destroy();
        finish({
          ok: false,
          status: null,
          retryAfterMs: null,
          detail: `timeout after ${request.timeoutMs}ms`,
        });
      }, request.timeoutMs);

      const onTransportError = (error: Error): void => {
        finish({
          ok: false,
          status: null,
          retryAfterMs: null,
          detail: `transport error: ${error.message}`,
        });
      };

      try {
        client = send(
          {
            protocol: target.protocol,
            // The hostname is passed through for TLS SNI and the Host header, while `lookup`
            // pins the socket to an address we have already checked.
            hostname: target.hostname,
            port: target.port || (isHttps ? 443 : 80),
            path: `${target.pathname}${target.search}`,
            method: 'POST',
            headers: {
              ...this.headersFor(request),
              'Content-Length': String(body.byteLength),
            },
            lookup: guardedLookup(addresses),
          },
          (response) => {
            const status = response.statusCode ?? 0;
            const chunks: Buffer[] = [];
            let size = 0;
            response.on('data', (chunk: Buffer) => {
              // Cap what is retained: these strings are persisted and rendered to operators,
              // and an unbounded error page from a proxy would bloat the table.
              if (size >= 500) return;
              chunks.push(chunk);
              size += chunk.length;
            });
            response.on('end', () => {
              const text = Buffer.concat(chunks).toString('utf8').slice(0, 500);
              const ok = status >= 200 && status < 300;
              finish({
                ok,
                status,
                retryAfterMs: parseRetryAfterSeconds(response.headers['retry-after'] as string),
                detail: ok ? null : `HTTP ${status} ${text}`.trim(),
                permanent: !ok && isPermanentStatus(status),
              });
            });
            response.on('error', onTransportError);
          },
        );

        client.on('error', onTransportError);
        client.end(body);
      } catch (error) {
        // `http.request` throws synchronously on malformed options; that is this
        // message's problem, not the process's.
        onTransportError(error instanceof Error ? error : new Error(String(error)));
      }
    });
  }

  private headersFor(request: DeliveryRequest): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      [SIGNATURE_HEADER]: request.signatureHeader,
      [EVENT_ID_HEADER]: request.deliveryId,
      [EVENT_TYPE_HEADER]: request.event,
      [ATTEMPT_HEADER]: String(request.attempt),
      'User-Agent': 'CVEM-Webhook/1',
    };
  }

  /**
   * Read a bounded amount of the failure body for the delivery log.
   *
   * The response is truncated because these strings are written to the database and shown
   * in an operator view; an unbounded error page from a proxy would bloat the table and
   * the UI.
   */
  private async summarise(status: number, read: () => Promise<string>): Promise<string> {
    let text = '';
    try {
      text = (await read()).slice(0, 500);
    } catch {
      text = '<unreadable body>';
    }
    return `HTTP ${status} ${text}`.trim();
  }
}

/**
 * Signature of a `dns.lookup`-compatible resolver.
 *
 * Declared locally because `@types/node@20` does not export `LookupFunction`, and because
 * the real callback has two overloads: `(address, family)` for a single result and
 * `(addresses[])` when the caller passed `all: true`. Both are honoured below.
 */
type LookupCallback = (
  err: NodeJS.ErrnoException | null,
  address: string | LookupAddress[],
  family?: number,
) => void;

/**
 * A `lookup` implementation that hands the socket only addresses already cleared for
 * delivery. Returning a validated fixed list also removes the window between validation
 * and connect, which is what a second, attacker-controlled lookup would otherwise open.
 */
function guardedLookup(addresses: LookupAddress[]): (
  hostname: string,
  options: LookupOptions,
  callback: LookupCallback,
) => void {
  return (hostname, options, callback) => {
    const wantsAll = options?.all === true;
    const family = typeof options?.family === 'number' ? options.family : 0;
    const usable = family ? addresses.filter((a) => a.family === family) : addresses;
    if (usable.length === 0) {
      callback(new Error(`no address for ${hostname} in family ${family || 'any'}`), []);
      return;
    }
    if (wantsAll) {
      callback(null, usable);
      return;
    }
    callback(null, usable[0].address, usable[0].family);
  };
}

/**
 * Whether a non-2xx response is worth retrying.
 *
 * 4xx (except 408/429) means the request itself was rejected — a wrong path, a payload the
 * receiver refuses, an auth failure. Sending the identical payload again produces the
 * identical rejection, so those are marked permanent and the message goes straight to dead
 * rather than spending its attempt budget rediscovering a deterministic answer.
 */
function isPermanentStatus(status: number): boolean {
  if (status >= 400 && status < 500) {
    return status !== 408 && status !== 425 && status !== 429;
  }
  return false;
}