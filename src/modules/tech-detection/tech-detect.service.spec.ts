import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { AddressInfo } from 'node:net';
import { it } from 'node:test';
import { mapWappalyzerTechnologies, TechDetectService } from './tech-detect.service';

it('preserves the full inventory while only matching valid CPE identities', () => {
  const result = mapWappalyzerTechnologies([
    { name: 'nginx', cpe: 'cpe:2.3:a:nginx:nginx:*:*:*:*:*:*:*:*', version: '1.26.3', confidence: 100 },
    { name: 'PHP', cpe: 'cpe:/a:php:php', version: '8.3.4', confidence: 100 },
    { name: 'React', slug: 'react', version: '19.0.0', confidence: 100 },
    { name: 'Unknown analytics', slug: 'unknown-analytics', confidence: 50 },
    { name: 'Wildcard', cpe: 'cpe:2.3:a:*:*:*:*:*:*:*:*:*:*', confidence: 100 },
  ]);
  assert.equal(result.length, 5);
  assert.deepEqual(result[0], { name: 'nginx', vendor: 'nginx', product: 'nginx', version: '1.26.3', confidence: 'certain', matchable: true });
  assert.equal(result[1].vendor, 'php');
  assert.equal(result[2].vendor, 'facebook');
  assert.equal(result[3].matchable, false);
  assert.equal(result[3].confidence, 'tentative');
  assert.equal(result[4].matchable, false);
});

it('deduplicates CPE identities without losing a discovered version', () => {
  const result = mapWappalyzerTechnologies([
    { name: 'jQuery', slug: 'jquery', confidence: 50 },
    { name: 'jQuery', slug: 'jquery', version: '3.7.1', confidence: 100 },
  ]);
  assert.equal(result.length, 1);
  assert.equal(result[0].version, '3.7.1');
  assert.equal(result[0].confidence, 'certain');
});

it('rejects unsupported schemes and embedded credentials before launching a browser', async () => {
  const detector = new TechDetectService();
  await assert.rejects(detector.detect('ftp://example.com'), /HTTP\(S\)/);
  await assert.rejects(detector.detect('https://user:password@example.com'), /without credentials/);
});

it('runs real headless Wappalyzer detection, including redirects and delayed JavaScript', {
  skip: process.env.RUN_WAPPALYZER_INTEGRATION !== '1',
  timeout: 90_000,
}, async () => {
  const server = createServer((request, response) => {
    if (request.url === '/redirect') {
      response.writeHead(302, { Location: '/' });
      response.end();
      return;
    }
    response.writeHead(200, {
      'Content-Type': 'text/html',
      Server: 'nginx/1.26.3',
      'X-Powered-By': 'PHP/8.3.4',
      'Set-Cookie': 'PHPSESSID=test; Path=/',
    });
    response.end(`<html><head><meta name="generator" content="WordPress 6.7.2"></head>
      <body><script>setTimeout(() => { window.jQuery = {fn: {jquery: '3.7.1'}}; }, 2500);</script></body></html>`);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/redirect`;
    const result = await new TechDetectService().detect(url);
    for (const [name, version] of [['nginx', '1.26.3'], ['PHP', '8.3.4'], ['WordPress', '6.7.2'], ['jQuery', '3.7.1']]) {
      const technology = result.find((tech) => tech.name.toLowerCase() === name.toLowerCase());
      assert.ok(technology, `${name} missing from ${JSON.stringify(result)}`);
      assert.equal(technology.version, version, `${name} version`);
      assert.equal(technology.matchable, true);
    }
  } finally {
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});
