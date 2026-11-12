import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildEmailTemplate, renderEmailTemplate } from './email-template';
import {
  XEANDER_EMAIL_CHECK_MARK,
  XEANDER_EMAIL_TEST_HTML,
} from './xeander-integration-templates';

const source = {
  event: 'finding.created',
  deliveryId: 'delivery-1',
  attempt: 2,
  sentAt: '2026-10-31T00:00:00.000Z',
  payload: { asset: '<script>alert(1)</script>', severity: 'critical' },
};

describe('email templates', () => {
  it('replaces known variables and drops unknown ones', () => {
    assert.equal(
      renderEmailTemplate('{{event}} / {{attempt}} / {{nope}}', { event: 'asset.created', attempt: '3' }),
      'asset.created / 3 / ',
    );
  });

  it('keeps the subject as plain text and escapes HTML values', () => {
    const content = buildEmailTemplate(source, {
      subject: 'New {{event}} for {{deliveryId}}',
      html: '<h1>{{event}}</h1><pre>{{payload}}</pre>',
    });
    assert.equal(content.subject, 'New finding.created for delivery-1');
    assert.match(content.html ?? '', /finding\.created/);
    assert.match(content.html ?? '', /&lt;script&gt;/);
    assert.equal((content.html ?? '').includes('<script>'), false);
  });

  it('returns nulls when no template is configured', () => {
    const content = buildEmailTemplate(source, { subject: null, html: null });
    assert.equal(content.subject, null);
    assert.equal(content.html, null);
  });

  it('trims a subject template and caps its length', () => {
    const content = buildEmailTemplate(source, { subject: `  ${'x'.repeat(400)}  ` });
    assert.equal(content.subject?.length, 300);
  });

  it('turns the event into a human title instead of the raw name', () => {
    const content = buildEmailTemplate(
      { event: 'asset.created', deliveryId: 'd-1', attempt: 1, sentAt: '2026-10-31T00:00:00.000Z', payload: {} },
      { subject: '[CVEM] {{title}}' },
    );
    assert.equal(content.subject, '[CVEM] New Asset Created');
  });

  it('builds facts from the payload for the template table', () => {
    const content = buildEmailTemplate(
      {
        event: 'asset.created',
        deliveryId: 'd-1',
        attempt: 1,
        sentAt: '2026-10-31T00:00:00.000Z',
        payload: { assetId: 7, name: 'portal.example', status: 'active', criticality: 'high' },
      },
      { html: '<h1>{{title}}</h1><table>{{facts}}</table>' },
    );
    assert.match(content.html ?? '', /New asset: portal\.example/);
    assert.match(content.html ?? '', /Asset ID/);
    assert.match(content.html ?? '', /portal\.example/);
    assert.match(content.html ?? '', /High/);
  });

  it('renders a severity badge for advisories', () => {
    const content = buildEmailTemplate(
      {
        event: 'vulnerability.created',
        deliveryId: 'd-1',
        attempt: 1,
        sentAt: '2026-10-31T00:00:00.000Z',
        payload: { cveId: 'CVE-2026-31842', severity: 'critical', cvssScore: 9.8 },
      },
      { html: '{{badge}} {{title}} {{facts}}' },
    );
    assert.match(content.html ?? '', /Critical/);
    assert.match(content.html ?? '', /#b02a33/);
    assert.match(content.html ?? '', /New advisory: CVE-2026-31842/);
    assert.match(content.html ?? '', /9\.8/);
  });

  it('renders the full description and every CPE line', () => {
    const content = buildEmailTemplate(
      {
        event: 'vulnerability.created',
        deliveryId: 'd-1',
        attempt: 1,
        sentAt: '2026-10-31T00:00:00.000Z',
        payload: {
          cveId: 'CVE-2026-31842',
          severity: 'critical',
          description: 'Line one.\n\nLine two with <script>alert(1)</script>.',
          cpes: ['cpe:2.3:a:acme:gateway:3.1.2:*:*:*:*:*:*:*', 'cpe:2.3:o:acme:firmware:1.8.0:*:*:*:*:*:*:*'],
          cpeCount: 2,
        },
      },
      { html: '{{descriptionBlock}}{{cpesBlock}}' },
    );
    assert.match(content.html ?? '', /Line one\./);
    assert.match(content.html ?? '', /Line two with/);
    assert.match(content.html ?? '', /&lt;script&gt;/);
    assert.match(content.html ?? '', /cpe:2\.3:a:acme:gateway:3\.1\.2/);
    assert.match(content.html ?? '', /cpe:2\.3:o:acme:firmware:1\.8\.0/);
    assert.match(content.html ?? '', /Affected products \(2\)/);
  });

  it('injects the sending department name and logo mark', () => {
    const content = buildEmailTemplate(
      {
        event: 'vulnerability.created',
        deliveryId: 'd-1',
        attempt: 1,
        sentAt: '2026-10-31T00:00:00.000Z',
        payload: { cveId: 'CVE-2026-31842', severity: 'critical' },
        brand: { departmentName: 'International Smart Card QI', logoDataUrl: null },
      },
      {
        subject: '[{{departmentName}}] {{title}}',
        html: '<div>{{departmentLogo}}</div><strong>{{departmentName}}</strong>',
      },
    );
    assert.equal(content.subject, '[International Smart Card QI] New advisory: CVE-2026-31842');
    assert.match(content.html ?? '', /International Smart Card QI/);
    assert.match(content.html ?? '', /data:image\/svg\+xml/);
  });

  it('renders the redesigned integration test title and channel facts', () => {
    const content = buildEmailTemplate(
      {
        event: 'integration.test',
        deliveryId: 'd-test',
        attempt: 1,
        sentAt: '2026-10-31T00:00:00.000Z',
        payload: { test: true, note: 'SMTP channel verification' },
        brand: { departmentName: 'International Smart Card QI', logoDataUrl: null },
      },
      {
        subject: '[{{departmentName}}] {{title}}',
        html: '{{badge}} {{title}} {{summary}} <table>{{facts}}</table>',
      },
    );
    assert.equal(content.subject, '[International Smart Card QI] Integration channel test');
    assert.match(content.html ?? '', /Test/);
    assert.match(content.html ?? '', /Integration channel test/);
    assert.match(content.html ?? '', /Channel/);
    assert.match(content.html ?? '', /SMTP channel verification/);
  });

  it('embeds a check mark beside What this means in the built-in integration HTML', () => {
    assert.match(XEANDER_EMAIL_TEST_HTML, /What this means/);
    assert.ok(XEANDER_EMAIL_TEST_HTML.includes(XEANDER_EMAIL_CHECK_MARK));
    assert.match(XEANDER_EMAIL_CHECK_MARK, /data:image\/svg\+xml/);
    assert.match(XEANDER_EMAIL_CHECK_MARK, /1a7a4c/);
  });

  it('names the asset and CVE for a finding.created mail', () => {
    const content = buildEmailTemplate(
      {
        event: 'finding.created',
        deliveryId: 'd-91',
        attempt: 1,
        sentAt: '2026-10-31T00:00:00.000Z',
        payload: {
          findingId: 91,
          assetId: 17,
          vulnerabilityId: 42,
          status: 'open',
          assetName: 'portal.example',
          assetUrl: 'https://portal.example',
          cveId: 'CVE-2026-123551',
          severity: 'critical',
          cvssScore: 9.8,
          technology: 'Nginx',
          technologyVendor: 'f5',
          technologyProduct: 'nginx',
          technologyVersion: '1.26.2',
          confidence: 'certain',
          certainty: 'confirmed',
        },
        brand: { departmentName: 'International Smart Card QI', logoDataUrl: null },
      },
      {
        subject: '[{{departmentName}}] {{title}}',
        html: '{{badge}} {{title}} {{summary}} <table>{{facts}}</table>',
      },
    );
    assert.equal(content.subject, '[International Smart Card QI] CVE-2026-123551 on portal.example');
    assert.match(content.html ?? '', /Critical/);
    assert.match(content.html ?? '', /CVE-2026-123551 on portal\.example/);
    assert.match(content.html ?? '', /Nginx on portal\.example matched CVE-2026-123551/);
    assert.match(content.html ?? '', /portal\.example/);
    assert.match(content.html ?? '', /https:\/\/portal\.example/);
    assert.match(content.html ?? '', /Technology/);
    assert.match(content.html ?? '', /1\.26\.2/);
    assert.match(content.html ?? '', /Certain/);
    assert.match(content.html ?? '', /Confirmed/);
    assert.match(content.html ?? '', /9\.8/);
  });
});
