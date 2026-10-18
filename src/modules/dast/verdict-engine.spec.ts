import assert from 'node:assert/strict';
import { it } from 'node:test';
import { assessZapAlert, versionVerdict } from './verdict-engine';

it('keeps ordinary ZAP alerts as candidates', () => {
  const result = assessZapAlert({ id: '1', pluginId: '40018', name: 'SQL Injection', risk: 'High', confidence: 'High', url: 'https://example.test/a?id=1', param: 'id' }, { source: 'zap', observedAt: new Date().toISOString(), observed: 'scanner evidence' });
  assert.equal(result.verdict, 'candidate');
});

it('confirms only a reviewed browser canary proof', () => {
  const result = assessZapAlert({ id: '1', pluginId: '40012', name: 'Cross Site Scripting', risk: 'Medium', confidence: 'High', url: 'https://example.test/a?q=x', param: 'q' }, { source: 'zap', observedAt: new Date().toISOString(), observed: 'scanner evidence' }, { source: 'browser', observedAt: new Date().toISOString(), canary: 'cvem-test', observed: 'executed' });
  assert.equal(result.verdict, 'confirmed');
  assert.equal(versionVerdict(true), 'version_match');
  assert.equal(versionVerdict(null), 'candidate');
});
