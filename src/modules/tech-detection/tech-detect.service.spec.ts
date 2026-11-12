import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { AddressInfo } from 'node:net';
import { it } from 'node:test';
import { collectFingerprintTechnologies, mapWappalyzerTechnologies, mergeDetectedTechs, parseHttpxOutput, TechDetectService } from './tech-detect.service';

it('preserves the full inventory while only matching valid CPE identities', () => {
  const result = mapWappalyzerTechnologies([
    { name: 'nginx', cpe: 'cpe:2.3:a:nginx:nginx:*:*:*:*:*:*:*:*', version: '1.26.3', confidence: 100 },
    { name: 'PHP', cpe: 'cpe:/a:php:php', version: '8.3.4', confidence: 100 },
    { name: 'React', slug: 'react', version: '19.0.0', confidence: 100 },
    { name: 'Unknown analytics', slug: 'unknown-analytics', confidence: 50 },
    { name: 'Wildcard', cpe: 'cpe:2.3:a:*:*:*:*:*:*:*:*:*:*', confidence: 100 },
  ]);
  assert.equal(result.length, 5);
  assert.deepEqual(result[0], { name: 'nginx', vendor: 'nginx', product: 'nginx', version: '1.26.3', confidence: 'certain', matchable: true, icon: null });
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
it('detects server and runtime from response headers without the extension', () => {
  const result = mapWappalyzerTechnologies(collectFingerprintTechnologies({
    headers: { server: 'nginx/1.28.3 (Ubuntu)', 'x-powered-by': 'PHP/8.5.5', 'set-cookie': 'PHPSESSID=abc; path=/' },
    html: '',
  }));
  assert.deepEqual(result.map((tech) => [tech.name, tech.version, tech.matchable]), [
    ['Nginx', '1.28.3', true],
    ['PHP', '8.5.5', true],
  ]);
});

it('detects WordPress from the generator meta and markup', () => {
  const result = mapWappalyzerTechnologies(collectFingerprintTechnologies({
    headers: {},
    html: '<link href="/wp-content/themes/x.css"><meta name="generator" content="WordPress 6.6.1">',
  }));
  const wordpress = result.find((tech) => tech.product === 'wordpress');
  assert.equal(wordpress?.version, '6.6.1');
  assert.equal(wordpress?.confidence, 'certain');
  assert.equal(wordpress?.matchable, true);
});

it('detects frontend libraries from script sources', () => {
  const result = mapWappalyzerTechnologies(collectFingerprintTechnologies({
    headers: {},
    html: '<script src="/js/jquery-3.7.1.min.js"></script><script src="/js/vue.min.js"></script>',
  }));
  assert.deepEqual(result.map((tech) => tech.name).sort(), ['Vue.js', 'jQuery']);
  assert.equal(result.find((tech) => tech.name === 'jQuery')?.version, '3.7.1');
});

it('reads the version out of npm and CDN asset paths', () => {
  const result = mapWappalyzerTechnologies(collectFingerprintTechnologies({
    headers: {},
    html: '<link rel="stylesheet" href="https://cdn.example/bootstrap@4.3.1/dist/css/bootstrap.min.css">'
      + '<script src="https://cdn.example/jquery/3.6.4/jquery.min.js"></script>',
  }));
  assert.equal(result.find((tech) => tech.name === 'Bootstrap')?.version, '4.3.1');
  assert.equal(result.find((tech) => tech.name === 'jQuery')?.version, '3.6.4');
});

it('leaves the version unset when the asset path carries none', () => {
  // A version-less asset is a lead, so the detector must not invent a version
  // from an unrelated number in the markup.
  const result = mapWappalyzerTechnologies(collectFingerprintTechnologies({
    headers: {},
    html: '<link rel="stylesheet" href="/css/bootstrap.min.css">'
      + '<script src="/js/jquery.min.js?ver=3.6.4"></script>',
  }));
  assert.equal(result.find((tech) => tech.name === 'Bootstrap')?.version, null);
  assert.equal(result.find((tech) => tech.name === 'jQuery')?.version, null);
});
it('parses httpx tech-detect JSON output with versions', () => {
  const parsed = parseHttpxOutput([
    '{"tech":["Nginx:1.28.3","PHP:8.5.5","Bootstrap"]}',
    '{"webserver":"nginx/1.28.3"}',
    'not json',
  ].join('\n'));
  const mapped = mapWappalyzerTechnologies(parsed);
  assert.deepEqual(mapped.map((tech) => [tech.name, tech.version]), [
    ['Nginx', '1.28.3'],
    ['PHP', '8.5.5'],
    ['Bootstrap', null],
  ]);
});

it('returns no technologies for empty httpx output', () => {
  assert.deepEqual(parseHttpxOutput(''), []);
  assert.deepEqual(parseHttpxOutput('\n\n'), []);
});
it('normalizes an httpx webserver string with a parenthetical suffix', () => {
  const parsed = parseHttpxOutput('{"webserver":"nginx/1.28.3 (Ubuntu)"}');
  const mapped = mapWappalyzerTechnologies(parsed);
  assert.deepEqual(mapped.map((tech) => [tech.name, tech.version]), [['nginx', '1.28.3']]);
});
it('merges Wappalyzer and httpx inventories without losing versions', () => {
  const wappalyzer = [{ name: 'Nginx', vendor: 'nginx', product: 'nginx', version: null, confidence: 'tentative' as const, matchable: true }];
  const httpx = [{ name: 'Nginx', vendor: 'nginx', product: 'nginx', version: '1.28.3', confidence: 'certain' as const, matchable: true }];
  const merged = mergeDetectedTechs(wappalyzer, httpx);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].version, '1.28.3');
  assert.equal(merged[0].confidence, 'certain');
});