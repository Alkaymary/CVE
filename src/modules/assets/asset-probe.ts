import { lookup } from 'dns/promises';

export type ProbeColor = 'green' | 'blue' | 'red';

export interface ProbeResult {
  url: string;
  reachable: boolean;
  ip: string | null;
  status: number | null;
  color: ProbeColor;
  error: string | null;
  country: string | null;
  countryCode: string | null;
}

const PROBE_TIMEOUT_MS = 8000;

interface GeoInfo {
  country: string | null;
  countryCode: string | null;
}

/* Successful lookups only, so a transient failure is retried on the next probe. */
const geoCache = new Map<string, GeoInfo>();

/** IP -> country via ipapi.co (no key, HTTPS). Never throws. */
async function geoLookup(ip: string): Promise<GeoInfo> {
  const cached = geoCache.get(ip);
  if (cached) return cached;
  const empty: GeoInfo = { country: null, countryCode: null };
  try {
    const response = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, {
      signal: AbortSignal.timeout(5000),
      headers: { 'User-Agent': 'CVEM-probe/1.0', Accept: 'application/json' },
    });
    if (!response.ok) return empty;
    const body = (await response.json()) as { country_code?: string; country_name?: string; error?: boolean };
    if (body.error || !body.country_code) return empty;
    const info: GeoInfo = { country: body.country_name ?? null, countryCode: body.country_code.toUpperCase() };
    geoCache.set(ip, info);
    return info;
  } catch {
    return empty;
  }
}

/**
 * Reachability check for an asset URL.
 * green: got a 2xx response. blue: reachable but 3xx/4xx/5xx.
 * red: DNS failure, timeout, or connection error.
 */
export async function probeUrl(rawUrl: string): Promise<ProbeResult> {
  const result = await probeCore(rawUrl);
  if (!result.ip) return { ...result, country: null, countryCode: null };
  const geo = await geoLookup(result.ip);
  return { ...result, country: geo.country, countryCode: geo.countryCode };
}

async function probeCore(rawUrl: string): Promise<Omit<ProbeResult, 'country' | 'countryCode'> & Partial<GeoInfo>> {
  const fail = (error: string, ip: string | null = null) => ({
    url: rawUrl, reachable: false, ip, status: null, color: 'red' as ProbeColor, error,
  });

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return fail('invalid url');
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return fail('unsupported protocol');

  let ip: string | null = null;
  try {
    ip = (await lookup(url.hostname)).address;
  } catch {
    return fail('dns lookup failed');
  }

  try {
    const response = await fetch(url, {
      method: 'GET',
      redirect: 'manual',
      signal: AbortSignal.timeout(PROBE_TIMEOUT_MS),
      headers: { 'User-Agent': 'CVEM-probe/1.0' },
    });
    await response.body?.cancel();
    const status = response.status;
    const isOk = status >= 200 && status < 300;
    return { url: rawUrl, reachable: true, ip, status, color: isOk ? 'green' : 'blue', error: null };
  } catch (error) {
    return fail(error instanceof Error ? error.message : 'connection failed', ip);
  }
}
