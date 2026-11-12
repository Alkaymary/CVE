import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ConfigService } from '@nestjs/config';
import { EmailDestination, type EmailMessage, type EmailTransport } from './email.destination';
import type { DeliveryRequest } from './delivery-destination';
import { INTEGRATION_TEST } from './delivery-destination';

const configured = {
  get: (key: string) => ({
    'email.host': 'smtp.example.test',
    'email.port': 587,
    'email.secure': false,
    'email.user': 'mailer',
    'email.pass': 'never-render-this',
    'email.from': 'cvem@example.test',
    'email.timeoutMs': 5_000,
  } as Record<string, unknown>)[key],
} as ConfigService;

function request(overrides: Partial<DeliveryRequest> = {}): DeliveryRequest {
  return {
    url: '',
    event: INTEGRATION_TEST,
    body: JSON.stringify({
      event: INTEGRATION_TEST,
      sentAt: '2026-10-24T00:00:00.000Z',
      data: { test: true },
    }),
    signatureHeader: '',
    deliveryId: '4b3d2f53-0654-4f42-a7f2-0f3e53bb60f5',
    attempt: 1,
    timeoutMs: 5_000,
    secret: '',
    recipients: ['security@example.test'],
    ...overrides,
  };
}

describe('EmailDestination', () => {
  it('returns a permanent configuration error when SMTP is absent', async () => {
    const destination = new EmailDestination({ get: () => undefined } as unknown as ConfigService);
    const result = await destination.deliver(request());
    assert.equal(result.ok, false);
    assert.equal(result.permanent, true);
    assert.match(result.detail ?? '', /SMTP_HOST/);
  });

  it('sends a test message to every unique recipient without exposing SMTP credentials', async () => {
    const sent: EmailMessage[] = [];
    const transport: EmailTransport = {
      sendMail: async (message) => {
        sent.push(message);
        return { accepted: message.to };
      },
    };
    const destination = new EmailDestination(configured, transport);
    const result = await destination.deliver(request({
      recipients: ['security@example.test', 'security@example.test', 'ops@example.test'],
    }));

    assert.equal(result.ok, true);
    assert.equal(sent.length, 1);
    assert.deepEqual(sent[0].to, ['security@example.test', 'ops@example.test']);
    assert.equal(sent[0].subject, 'Xeander integration test');
    assert.match(sent[0].text, /test message/);
    assert.equal(sent[0].headers['X-CVEM-Event'], INTEGRATION_TEST);
    assert.equal(JSON.stringify(sent[0]).includes('never-render-this'), false);
  });

  it('marks authentication and recipient failures as permanent', async () => {
    const authFailure = new EmailDestination(configured, {
      sendMail: async () => { throw Object.assign(new Error('invalid login'), { code: 'EAUTH' }); },
    });
    const authResult = await authFailure.deliver(request());
    assert.equal(authResult.permanent, true);
    assert.equal(authResult.detail, 'SMTP authentication failed at smtp.example.test:587');

    const rejected = new EmailDestination(configured, {
      sendMail: async () => ({ accepted: [], rejected: ['security@example.test'] }),
    });
    const rejectedResult = await rejected.deliver(request());
    assert.equal(rejectedResult.ok, false);
    assert.equal(rejectedResult.permanent, true);
  });

  it('leaves transient SMTP failures retryable', async () => {
    const destination = new EmailDestination(configured, {
      sendMail: async () => { throw Object.assign(new Error('connection reset'), { code: 'ECONNECTION' }); },
    });
    const result = await destination.deliver(request());
    assert.equal(result.ok, false);
    assert.equal(result.permanent, false);
    assert.match(result.detail ?? '', /connection reset/);
  });

  it('rejects a malformed event body without sending it', async () => {
    let called = false;
    const destination = new EmailDestination(configured, {
      sendMail: async () => { called = true; },
    });
    const result = await destination.deliver(request({ body: '{' }));
    assert.equal(result.permanent, true);
    assert.equal(called, false);
  });

  it('sends a department channel through that department relay', async () => {
    const sent: EmailMessage[] = [];
    const smtp = {
      resolve: async (workspaceId: number | null) => (workspaceId === 3
        ? {
            host: 'smtp.department.test',
            port: 465,
            secure: true,
            user: 'dept-mailer',
            pass: 'department-secret',
            from: 'soc@department.test',
            subjectTemplate: null,
            htmlTemplate: null,
            version: 'v1',
            source: 'department' as const,
          }
        : null),
      template: async () => ({ subjectTemplate: null, htmlTemplate: null }),
    templateForEvent: async () => ({ subjectTemplate: null, htmlTemplate: null }),
    };
    const destination = new EmailDestination(configured, {
      sendMail: async (message) => { sent.push(message); return { accepted: message.to }; },
    }, smtp as never);

    const result = await destination.deliver(request({ workspaceId: 3 }));
    assert.equal(result.ok, true);
    assert.equal(sent[0].from, 'soc@department.test');
    assert.equal(JSON.stringify(sent[0]).includes('department-secret'), false);
  });
});
