import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  buildProjectAlertMessage,
  describeItem,
  escapeHtml,
  MAX_ALERT_ITEMS,
  ProjectAlertItem,
} from './project-alert-message';

const item = (overrides: Partial<ProjectAlertItem> = {}): ProjectAlertItem => ({
  findingId: 1,
  cveId: 'CVE-2021-44228',
  severity: 'critical',
  assetId: 461,
  assetName: 'MENTA',
  assetUrl: 'https://menta.ae',
  component: 'angular',
  version: '14.3.0',
  product: 'angular',
  ...overrides,
});

test('the message names the asset address, the component, its version and the advisory product', () => {
  const message = buildProjectAlertMessage({
    projectName: 'E-Government Platform',
    projectKey: 'ASM-001',
    total: 1,
    items: [item()],
  });

  assert.match(message.subject, /1 new finding/);
  assert.match(message.subject, /E-Government Platform/);
  assert.ok(message.text.includes('https://menta.ae'), 'the asset address is in the text body');
  assert.ok(message.text.includes('angular 14.3.0'), 'the component and version are in the text body');
  assert.ok(message.text.includes('advisory product angular'), 'the advisory product is in the text body');
  assert.ok(message.text.includes('CVE-2021-44228'), 'the advisory id is in the text body');
  assert.ok(message.text.includes('critical'), 'the severity is in the text body');

  assert.ok(message.html.includes('href="https://menta.ae"'), 'the asset address is a link');
  assert.ok(message.html.includes('angular 14.3.0'));
  assert.ok(message.html.includes('advisory product angular'));
  assert.ok(message.html.includes('<code>CVE-2021-44228</code>'));
});

test('a component without a detected version says the version is unknown', () => {
  const message = buildProjectAlertMessage({
    projectName: 'Project',
    projectKey: 'P-1',
    total: 1,
    items: [item({ version: null })],
  });

  assert.ok(message.text.includes('angular (version not detected)'));
  assert.ok(!message.text.includes('angular null'));
  assert.ok(!message.text.includes('undefined'));
  assert.ok(message.html.includes('angular (version not detected)'));
});

test('an undetected component is stated instead of left blank', () => {
  const line = describeItem(item({ component: null, version: null, product: 'http_server' }));
  assert.ok(line.includes('component not detected'));
  assert.ok(line.includes('advisory product http_server'));
});

test('the asset falls back to its address and never prints a null url', () => {
  const message = buildProjectAlertMessage({
    projectName: 'Project',
    projectKey: 'P-1',
    total: 1,
    items: [item({ assetUrl: null })],
  });
  assert.ok(!message.text.includes('null'));
  assert.ok(!message.html.includes('null'));
});

test('values from the corpus are escaped in the html body', () => {
  const message = buildProjectAlertMessage({
    projectName: '<script>alert(1)</script>',
    projectKey: 'P&1',
    total: 1,
    items: [item({ assetName: '<img src=x>', component: 'a"b' })],
  });

  assert.ok(!message.html.includes('<script>'));
  assert.ok(!message.html.includes('<img src=x>'));
  assert.ok(message.html.includes('&lt;script&gt;'));
  assert.ok(message.html.includes('&quot;'));
  assert.equal(escapeHtml('&<>"\''), '&amp;&lt;&gt;&quot;&#39;');
});

test('a long batch is capped and says how many were left out', () => {
  const items = Array.from({ length: MAX_ALERT_ITEMS + 5 }, (_value, index) => item({
    findingId: index + 1,
    assetId: 500 + index,
  }));
  const message = buildProjectAlertMessage({
    projectName: 'Project',
    projectKey: 'P-1',
    total: items.length,
    items,
  });

  assert.equal(message.text.split('\n').filter((line) => line.startsWith('- ')).length, MAX_ALERT_ITEMS);
  assert.ok(message.text.includes('... and 5 more.'));
  assert.ok(message.text.includes(`${items.length} new finding(s) across ${items.length} asset(s)`));
  assert.ok(message.html.includes('...and 5 more.'));
});

test('one asset with several findings is counted once', () => {
  const message = buildProjectAlertMessage({
    projectName: 'Project',
    projectKey: 'P-1',
    total: 3,
    items: [
      item({ findingId: 1 }),
      item({ findingId: 2, cveId: 'CVE-2022-0001' }),
      item({ findingId: 3, cveId: 'CVE-2022-0002' }),
    ],
  });

  assert.ok(message.text.includes('3 new finding(s) across 1 asset(s)'));
});
