import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { INTEGRATION_TEST } from './delivery-destination';
import {
  TELEGRAM_TRANSPORT,
  type TelegramApiCall,
  type TelegramTransport,
} from './telegram.destination';
import { TelegramDestination } from './telegram.destination';

interface RecordedCall extends TelegramApiCall {
  token: string;
}

function stubTransport(respond: (call: RecordedCall) => {
  status: number;
  data: { ok?: boolean; description?: string; parameters?: { retry_after?: unknown } } | null;
}): { transport: TelegramTransport; calls: RecordedCall[] } {
  const calls: RecordedCall[] = [];
  return {
    calls,
    transport: {
      async request(call) {
        calls.push(call);
        const response = respond(call);
        return { status: response.status, data: response.data };
      },
    },
  };
}

function baseRequest(): Parameters<TelegramDestination['deliver']>[0] {
  return {
    url: '',
    event: INTEGRATION_TEST,
    body: JSON.stringify({ event: INTEGRATION_TEST, sentAt: '2026-01-01T00:00:00Z', data: { test: true } }),
    signatureHeader: '',
    deliveryId: 'd1',
    attempt: 1,
    timeoutMs: 1000,
    secret: '',
    chatIds: ['12345678'],
  };
}

function configWith(token: string, apiBase = 'https://api.telegram.test'): { get(key: string): unknown } {
  return {
    get: (key: string) => (key === 'telegram.botToken' ? token : key === 'telegram.apiBase' ? apiBase : undefined),
  };
}

describe('telegram destination', () => {
  it('reports not-configured as a permanent failure when the token is empty', async () => {
    const stub = stubTransport(() => ({ status: 200, data: { ok: true } }));
    const destination = Reflect.construct(TelegramDestination, [configWith(''), stub.transport]);
    const result = await destination.deliver(baseRequest());
    assert.equal(result.ok, false);
    assert.equal(result.permanent, true);
    assert.match(result.detail ?? '', /TELEGRAM_BOT_TOKEN/);
    assert.equal(stub.calls.length, 0);
  });

  it('sends one message per chat ID with the configured api base', async () => {
    const stub = stubTransport(() => ({ status: 200, data: { ok: true } }));
    const destination = Reflect.construct(TelegramDestination, [
      configWith('token-value', 'https://api.telegram.test'),
      stub.transport,
    ]);
    const result = await destination.deliver(baseRequest());
    assert.equal(result.ok, true);
    assert.equal(stub.calls.length, 1);
    assert.equal(stub.calls[0].path, 'sendMessage');
    assert.equal(stub.calls[0].token, 'token-value');
    assert.equal(stub.calls[0].apiBase, 'https://api.telegram.test');
    assert.equal(stub.calls[0].body.chat_id, '12345678');
  });

  it('de-duplicates chat IDs and keeps success when one chat fails permanently', async () => {
    const stub = stubTransport((call) =>
      call.body.chat_id === '-1'
        ? { status: 400, data: { ok: false, description: 'chat not found' } }
        : { status: 200, data: { ok: true } },
    );
    const destination = Reflect.construct(TelegramDestination, [configWith('token-value'), stub.transport]);
    const result = await destination.deliver({
      ...baseRequest(),
      chatIds: ['-1', '5', ' 5 ', ''],
    });
    assert.equal(result.ok, true);
    assert.equal(stub.calls.length, 2);
  });

  it('treats a 403 as permanent and a 429 as throttling with a retry hint', async () => {
    const forbidden = stubTransport(() => ({
      status: 403,
      data: { ok: false, description: 'bot was blocked by the user' },
    }));
    const forbiddenResult = await Reflect.construct(TelegramDestination, [
      configWith('token-value'),
      forbidden.transport,
    ]).deliver(baseRequest());
    assert.equal(forbiddenResult.ok, false);
    assert.equal(forbiddenResult.permanent, true);
    assert.match(forbiddenResult.detail ?? '', /blocked/);

    const limited = stubTransport(() => ({
      status: 429,
      data: { ok: false, description: 'Too Many Requests', parameters: { retry_after: 5 } },
    }));
    const limitedResult = await Reflect.construct(TelegramDestination, [
      configWith('token-value'),
      limited.transport,
    ]).deliver(baseRequest());
    assert.equal(limitedResult.ok, false);
    assert.equal(limitedResult.permanent, undefined);
    assert.equal(limitedResult.retryAfterMs, 5000);
  });

  it('truncates the payload under the sendMessage text limit', async () => {
    const stub = stubTransport(() => ({ status: 200, data: { ok: true } }));
    const destination = Reflect.construct(TelegramDestination, [configWith('token-value'), stub.transport]);
    const big = { test: 'x'.repeat(20_000) };
    await destination.deliver({
      ...baseRequest(),
      body: JSON.stringify({ event: 'corpus.changed', sentAt: '2026-01-01T00:00:00Z', data: big }),
    });
    const text = String(stub.calls[0].body.text);
    assert.ok(text.length <= 4096);
    assert.match(text, /truncated$/);
  });

  it('exposes its transport symbol and kind through the public surface', () => {
    assert.equal(typeof TELEGRAM_TRANSPORT, 'symbol');
    const destination = Reflect.construct(TelegramDestination, [configWith('token-value')]);
    assert.equal(destination.kind, 'telegram');
  });
});

describe('telegram vulnerability rendering', () => {
  interface VulnerabilityData {
    cveId: string;
    severity?: string | null;
    description?: string | null;
    source?: string | null;
    cvssScore?: number | null;
    published?: string | null;
    cpes?: string[];
    cpeCount?: number;
  }

  function vulnerabilityRequest(
    event: string,
    data: VulnerabilityData,
    overrides: Partial<Parameters<TelegramDestination['deliver']>[0]> = {},
  ): Parameters<TelegramDestination['deliver']>[0] {
    return {
      ...baseRequest(),
      event,
      body: JSON.stringify({ event, sentAt: '2026-01-01T00:00:00Z', data }),
      ...overrides,
    };
  }

  const created = 'vulnerability.created';

  const createdData: VulnerabilityData = {
    cveId: 'CVE-2026-1234',
    severity: 'HIGH',
    description: 'A crafted request (may) allow access. Risk: +high.',
    source: 'nvd',
    cvssScore: 9.8,
    published: '2026-10-24T09:30:00.000Z',
    cpes: ['cpe:2.3:a:nginx:nginx:1.26.3', 'cpe:2.3:a:vendor:app:* (>= 1.0, < 2.0)'],
    cpeCount: 2,
  };

  it('renders vulnerability.created as a MarkdownV2 document with CVE, description and CPE lines', async () => {
    const stub = stubTransport(() => ({ status: 200, data: { ok: true } }));
    const destination = Reflect.construct(TelegramDestination, [configWith('token-value'), stub.transport]);
    await destination.deliver(vulnerabilityRequest(created, createdData));
    const text = String(stub.calls[0].body.text);
    assert.equal(stub.calls[0].body.parse_mode, 'MarkdownV2');
    assert.match(text, /\*NEW VULNERABILITY ADVISORY\*/);
    assert.match(text, /\*CVE\\-2026\\-1234\*/);
    assert.match(text, /Severity: HIGH \\\| CVSS: 9\\\.8 \\\| Source: nvd/);
    assert.match(text, /\*Description\*/);
    assert.match(text, /\*Affected products \\\(CPE\\\)\*/);
    assert.match(text, /`cpe:2\.3:a:nginx:nginx:1\.26\.3`/);
    assert.match(text, /_Delivery ID: d1 \\\| attempt 1_/);
  });

  it('escapes MarkdownV2 reserved characters inside plain text and code spans', async () => {
    const stub = stubTransport(() => ({ status: 200, data: { ok: true } }));
    const destination = Reflect.construct(TelegramDestination, [configWith('token-value'), stub.transport]);
    await destination.deliver(vulnerabilityRequest(created, createdData));
    const text = String(stub.calls[0].body.text);
    // Parentheses, dots and plus signs in the description are literal text and must be escaped.
    assert.ok(text.includes('\\(may\\) allow access\\. Risk: \\+high\\.'));
    // Backslash is escaped inside code spans even though other characters are not.
    assert.ok(text.includes('`cpe:2.3:a:vendor:app:* (>= 1.0, < 2.0)`'));
  });

  it('renders vulnerability.updated with the updated title', async () => {
    const stub = stubTransport(() => ({ status: 200, data: { ok: true } }));
    const destination = Reflect.construct(TelegramDestination, [configWith('token-value'), stub.transport]);
    await destination.deliver(vulnerabilityRequest('vulnerability.updated', createdData));
    const text = String(stub.calls[0].body.text);
    assert.match(text, /\*UPDATED VULNERABILITY ADVISORY\*/);
  });

  it('falls back to the generic text for a vulnerability event without a cve ID', async () => {
    const stub = stubTransport(() => ({ status: 200, data: { ok: true } }));
    const destination = Reflect.construct(TelegramDestination, [configWith('token-value'), stub.transport]);
    await destination.deliver(
      vulnerabilityRequest(created, { cveId: '' } as VulnerabilityData),
    );
    assert.equal(stub.calls[0].body.parse_mode, undefined);
    assert.match(String(stub.calls[0].body.text), /CVEM received an integration event\./);
  });

  it('skips the description section when the payload has none', async () => {
    const stub = stubTransport(() => ({ status: 200, data: { ok: true } }));
    const destination = Reflect.construct(TelegramDestination, [configWith('token-value'), stub.transport]);
    await destination.deliver(
      vulnerabilityRequest(created, { ...createdData, description: null, cpes: undefined, cpeCount: undefined }),
    );
    const text = String(stub.calls[0].body.text);
    assert.match(text, /\*CVE\\-2026\\-1234\*/);
    assert.equal(text.includes('*Description*'), false);
    assert.equal(text.includes('Affected products'), false);
  });

  it('truncates a long description instead of exceeding the sendMessage limit', async () => {
    const stub = stubTransport(() => ({ status: 200, data: { ok: true } }));
    const destination = Reflect.construct(TelegramDestination, [configWith('token-value'), stub.transport]);
    await destination.deliver(
      vulnerabilityRequest(created, {
        ...createdData,
        description: 'Long advisory text. '.repeat(5000),
        cpes: Array.from({ length: 5 }, (_, index) => `cpe:2.3:a:vendor:product-${index}:1.0`),
        cpeCount: 5,
      }),
    );
    const text = String(stub.calls[0].body.text);
    assert.equal(text.length <= 4096, true);
    assert.match(text, /truncated/);
  });

  it('applies the department template and escapes every inserted value', async () => {
    const stub = stubTransport(() => ({ status: 200, data: { ok: true } }));
    const destination = Reflect.construct(TelegramDestination, [
      configWith('token-value'),
      stub.transport,
      { templateForEvent: async () => '*{{severity}}* {{cveId}}\n{{description}}\n{{cpes}}' },
    ]);
    const result = await destination.deliver(vulnerabilityRequest(created, createdData, { workspaceId: 3 }));
    assert.equal(result.ok, true);
    const text = String(stub.calls[0].body.text);
    assert.match(text, /^\*HIGH\*/);
    assert.match(text, /CVE\\-2026\\-1234/);
    assert.equal(/\(may\)/.test(text), false, 'parentheses are escaped');
    assert.match(text, /\\\(may\\\)/);
    assert.match(text, /cpe:2\\\.3:a:nginx:nginx:1\\\.26\\\.3/);
  });

  it('falls back to the built-in advisory when the template renders past the budget', async () => {
    const stub = stubTransport(() => ({ status: 200, data: { ok: true } }));
    const destination = Reflect.construct(TelegramDestination, [
      configWith('token-value'),
      stub.transport,
      { templateForEvent: async () => 'x'.repeat(4100) },
    ]);
    await destination.deliver(vulnerabilityRequest(created, createdData, { workspaceId: 3 }));
    const text = String(stub.calls[0].body.text);
    assert.match(text, /NEW VULNERABILITY ADVISORY/);
    assert.equal(text.length <= 4096, true);
  });

  it('keeps delivering the built-in advisory when the template lookup fails', async () => {
    const stub = stubTransport(() => ({ status: 200, data: { ok: true } }));
    const destination = Reflect.construct(TelegramDestination, [
      configWith('token-value'),
      stub.transport,
      { templateForEvent: async () => { throw new Error('database offline'); } },
    ]);
    const result = await destination.deliver(vulnerabilityRequest(created, createdData, { workspaceId: 3 }));
    assert.equal(result.ok, true);
    assert.match(String(stub.calls[0].body.text), /NEW VULNERABILITY ADVISORY/);
  });
});
