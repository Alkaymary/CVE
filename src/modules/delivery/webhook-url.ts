import { isIP } from 'node:net';

/**
 * Outbound URL policy for operator-registered webhooks.
 *
 * Registering a webhook is SSRF by nature: the service is told to make a signed POST to
 * an arbitrary URL. Left unchecked, that turns a privileged configuration endpoint into a
 * way to reach things the service — not the caller — can reach: cloud metadata endpoints
 * (169.254.169.254), databases on private ranges, cluster-internal admin ports, and the
 * API itself on `localhost`.
 *
 * The rule enforced here is "the destination must be a public internet address". Anything
 * else needs a deliberate override rather than a lucky default, because the failure mode of
 * getting this wrong is not a broken webhook, it is a data exfiltration primitive.
 */

export interface UrlPolicy {
  /** When true, destinations resolving to non-public addresses are permitted. */
  allowPrivateAddresses: boolean;
}

export const DEFAULT_URL_POLICY: UrlPolicy = { allowPrivateAddresses: false };

/** DI token for the shared {@link UrlPolicy}, so registration and transport cannot diverge. */
export const WEBHOOK_URL_POLICY = Symbol('WEBHOOK_URL_POLICY');

/**
 * Classify an IP address as non-public.
 *
 * Covers the ranges that matter for SSRF rather than attempting to enumerate all reserved
 * space: loopback, RFC1918 private ranges, carrier-grade NAT, link-local (which is where
 * cloud metadata lives), unique-local IPv6, and IPv6 loopback/unspecified. Multicast and
 * broadcast are refused too — neither is a webhook destination.
 */
export function isPrivateAddress(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) {
    const [a, b] = ip.split('.').map(Number);
    if (a === 0) return true; // 0.0.0.0/8 "this network"
    if (a === 10) return true; // RFC1918
    if (a === 127) return true; // loopback
    if (a === 169 && b === 254) return true; // link-local: cloud metadata
    if (a === 172 && b >= 16 && b <= 31) return true; // RFC1918
    if (a === 192 && b === 168) return true; // RFC1918
    if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64/10
    if (a === 192 && b === 0) return true; // IETF protocol assignments 192.0.0.0/24
    if (a === 192 && b === 88) return true; // 6to4 relay anycast
    if (a === 198 && (b === 18 || b === 19)) return true; // benchmarking
    if (a >= 224) return true; // multicast + reserved + broadcast
    return false;
  }
  if (version === 6) {
    const lower = ip.toLowerCase();
    if (lower === '::' || lower === '::1') return true;
    if (lower.startsWith('fe80')) return true; // link-local
    // fc00::/7 unique-local. Expressed as a prefix check because ::ffff: mapped
    // addresses are unwrapped before reaching here.
    const first = parseInt(lower.slice(0, 2), 16);
    if ((first & 0xfe) === 0xfc) return true;
    if (lower.startsWith('ff')) return true; // multicast
    if (lower.startsWith('2001:db8')) return true; // documentation
    return false;
  }
  // Not an IP literal at all.
  return false;
}

/** Normalise an IPv4-mapped IPv6 address (`::ffff:10.0.0.1`) to its IPv4 form. */
export function normaliseAddress(address: string): string {
  return address.startsWith('::ffff:') && isIP(address) === 6
    ? address.slice('::ffff:'.length)
    : address;
}

export class WebhookUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'WebhookUrlError';
  }
}

/**
 * Syntactic and literal-address validation, applied when a subscription is registered.
 *
 * This is the check an operator sees immediately, so it rejects an obviously internal
 * target at configuration time rather than at 3am on the first delivery. It cannot be the
 * only check: a hostname can resolve to a private address later, which is why the transport
 * re-validates at connect time in `http-webhook.destination.ts`.
 */
export function assertWebhookUrl(raw: string, policy: UrlPolicy = DEFAULT_URL_POLICY): URL {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new WebhookUrlError(`invalid url: ${raw}`);
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new WebhookUrlError('url must use http or https');
  }
  if (parsed.username || parsed.password) {
    // Credentials in a webhook URL end up in our logs and in the receiver's access log,
    // and they authenticate the request to a host we do not control.
    throw new WebhookUrlError('url must not embed credentials');
  }
  if (policy.allowPrivateAddresses) {
    return parsed;
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, '');
  if (host.toLowerCase() === 'localhost' || host.toLowerCase().endsWith('.localhost')) {
    throw new WebhookUrlError('url host is not a public address');
  }
  if (isIP(host) !== 0) {
    const literal = normaliseAddress(host);
    if (isPrivateAddress(literal)) {
      throw new WebhookUrlError('url host is not a public address');
    }
    return parsed;
  }
  if (host === 'metadata.google.internal' || host.endsWith('.internal')) {
    throw new WebhookUrlError('url host is not a public address');
  }
  return parsed;
}

/**
 * Resolve and check a hostname immediately before connecting.
 *
 * Called from inside the socket `lookup`, so the address that is validated is the address
 * the socket connects to. That ordering is the whole point: a registration-time check on a
 * hostname can be invalidated by DNS answering differently one second later, and only
 * checking at connect time closes that rebinding window.
 */
export async function assertResolvablePublicHost(
  hostname: string,
  resolve: (host: string) => Promise<Array<{ address: string }>>,
  policy: UrlPolicy = DEFAULT_URL_POLICY,
): Promise<void> {
  if (policy.allowPrivateAddresses) {
    return;
  }
  const host = hostname.replace(/^\[|\]$/g, '');
  if (isIP(host) !== 0) {
    if (isPrivateAddress(normaliseAddress(host))) {
      throw new WebhookUrlError('destination resolves to a non-public address');
    }
    return;
  }
  const addresses = await resolve(host);
  if (addresses.length === 0) {
    throw new WebhookUrlError(`destination hostname did not resolve: ${host}`);
  }
  for (const { address } of addresses) {
    if (isPrivateAddress(normaliseAddress(address))) {
      throw new WebhookUrlError('destination resolves to a non-public address');
    }
  }
}