import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { classifyStack, TECH_STACKS } from './tech-stack';

describe('technology stack classification', () => {
  it('places the server, the database and the OS on the infrastructure layer', () => {
    assert.equal(classifyStack('F5', 'nginx'), 'infrastructure');
    assert.equal(classifyStack('Apache', 'HTTP Server'), 'infrastructure');
    assert.equal(classifyStack('Cloudflare', 'cloudflare'), 'infrastructure');
    assert.equal(classifyStack('Oracle', 'MySQL'), 'infrastructure');
    assert.equal(classifyStack('Canonical', 'Ubuntu'), 'infrastructure');
  });

  it('separates the runtime from the framework', () => {
    assert.equal(classifyStack('PHP', 'PHP'), 'runtime');
    assert.equal(classifyStack('Node.js', 'Node.js'), 'runtime');
    assert.equal(classifyStack('Laravel', 'Laravel'), 'framework');
    assert.equal(classifyStack('Automattic', 'WordPress'), 'cms');
  });

  it('groups front-end packages as libraries and hosted endpoints as services', () => {
    assert.equal(classifyStack('jQuery', 'jQuery'), 'library');
    assert.equal(classifyStack('Bootstrap', 'Bootstrap'), 'library');
    assert.equal(classifyStack('Google', 'google-font-api'), 'service');
    assert.equal(classifyStack('Cloudflare', 'cloudflare-bot-management'), 'service');
  });

  it('says other instead of guessing, and survives empty input', () => {
    assert.equal(classifyStack('Acme', 'Widget Server'), 'other');
    assert.equal(classifyStack(null, null), 'other');
    assert.equal(classifyStack('', undefined), 'other');
  });

  it('only ever returns a declared stack', () => {
    for (const product of ['nginx', 'PHP', 'Laravel', 'WordPress', 'jQuery', 'hsts', 'mystery']) {
      assert.ok((TECH_STACKS as readonly string[]).includes(classifyStack('', product)));
    }
  });
});
