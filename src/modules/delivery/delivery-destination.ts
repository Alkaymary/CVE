export const INTEGRATION_TEST = 'integration.test';

/**
 * How a message physically reaches its destination.
 *
 * The outbox owns *when* and *whether* a message is retried; a destination owns only the
 * transport. Keeping the transport behind this interface is what lets the same queue,
 * backoff, and delivery log serve webhooks today and any other channel tomorrow —
 * a message queue, an SMTP relay, or a file drop — without the retry logic being
 * rewritten for each one.
 */
export interface DeliveryRequest {
  /** Endpoint as registered by the subscriber. */
  url: string;
  /** Event name, e.g. `corpus.changed`. */
  event: string;
  /** Pre-serialised body. Destinations must send these bytes unmodified, because the
   *  signature is computed over exactly what was signed. */
  body: string;
  /** Value for `SIGNATURE_HEADER`. */
  signatureHeader: string;
  /** Stable per-message id, for receiver-side de-duplication. */
  deliveryId: string;
  /** 1-based attempt number. */
  attempt: number;
  timeoutMs: number;
  /**
   * Department that owns the subscription, when it has one. Destinations that resolve a
   * department-level transport (the SMTP relay) need it; the others ignore it.
   */
  workspaceId?: number | null;
  /** Named SMTP server chosen by an email subscription; null uses the department default. */
  serverId?: number | null;
  /** Subscription secret, for destinations that authenticate rather than sign. */
  secret: string;
  /** Recipients for email subscriptions. Unused by HTTP webhooks. */
  recipients?: string[];
  /** Chat IDs for Telegram subscriptions. Unused by HTTP webhooks and email. */
  chatIds?: string[];
}

export interface DeliveryResult {
  /** True only for a 2xx. Anything else is a failure to be retried. */
  ok: boolean;
  /**
   * HTTP status, or null when no request ever completed. A transport failure (DNS,
   * refused connection, timeout) has no status, and conflating that with any particular
   * status would make the delivery log lie about what happened.
   */
  status?: number | null;
  /** Receiver-supplied retry hint, in milliseconds. */
  retryAfterMs?: number | null;
  /** Short, already-truncated text for the delivery log. Never the full body. */
  detail?: string | null;
  /**
   * True when retrying cannot possibly help: a 4xx that is not a throttle, or a URL that
   * violates the outbound policy.
   *
   * Without this, a permanently malformed payload is resent up to `maxAttempts` times and
   * each rejection counts against the subscription's consecutive-failure budget, so one
   * bad message eventually disables a healthy endpoint. The queue honours this flag and
   * marks the message dead immediately.
   */
  permanent?: boolean;
}

export interface DeliveryDestination {
  /** Identifies the transport in logs, e.g. `http-webhook`. */
  readonly kind: string;
  deliver(request: DeliveryRequest): Promise<DeliveryResult>;
}