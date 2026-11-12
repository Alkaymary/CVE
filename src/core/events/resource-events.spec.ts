import 'reflect-metadata';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CveEntity } from '../entities/cve.entity';
import {
  CPE_SUMMARY_LIMIT,
  formatCpeEntry,
  toVulnerabilityEvent,
  type VulnerabilityEventSource,
} from './resource-events';

describe('vulnerability event payload', () => {
  it('includes the stored description for every advisory source without serializing the entity', () => {
    const row = Object.assign(new CveEntity(), {
      id: 42, cveId: 'CVE-2026-1234', severity: 'HIGH',
      description: 'A crafted request can expose application data.\nAffected versions require an update.',
      references: [{ url: 'https://example.org/advisory' }],
    });
    const sources: VulnerabilityEventSource[] = ['nvd', 'cvefeed', 'redhat', 'manual'];
    for (const source of sources) {
      assert.deepEqual(toVulnerabilityEvent(row, source), {
        vulnerabilityId: 42, cveId: 'CVE-2026-1234', severity: 'HIGH',
        description: row.description, source,
        cvssScore: null, published: null,
      });
    }
  });

  it('sends null when the advisory has no description', () => {
    const row = Object.assign(new CveEntity(), { id: 42, cveId: 'CVE-2026-1234', severity: null, description: null });
    assert.equal(toVulnerabilityEvent(row, 'nvd').description, null);
  });

  it('preserves long descriptions instead of silently truncating them', () => {
    const description = 'Full advisory description.\n'.repeat(3000);
    const row = Object.assign(new CveEntity(), { id: 42, cveId: 'CVE-2026-1234', severity: 'HIGH', description });
    assert.equal(toVulnerabilityEvent(row, 'nvd').description, description);
  });

  it('exposes cvss score and publication time for feeds that carry them', () => {
    const row = Object.assign(new CveEntity(), {
      id: 42, cveId: 'CVE-2026-1234', severity: 'HIGH', description: null,
      cvssScore: 9.8,
      published: new Date('2026-10-24T09:30:00.000Z'),
    });
    assert.equal(toVulnerabilityEvent(row, 'nvd').cvssScore, 9.8);
    assert.equal(toVulnerabilityEvent(row, 'nvd').published, '2026-10-24T09:30:00.000Z');
  });

  it('omits the CPE summary entirely for sources without affected-product data', () => {
    const row = Object.assign(new CveEntity(), { id: 42, cveId: 'CVE-2026-1234', severity: null, description: null });
    const payload = toVulnerabilityEvent(row, 'cvefeed');
    assert.equal('cpes' in payload, false);
    assert.equal('cpeCount' in payload, false);
  });

  it('summarizes affected products as CPE 2.3 strings with annotated ranges', () => {
    const row = Object.assign(new CveEntity(), { id: 42, cveId: 'CVE-2026-1234', severity: 'HIGH', description: null });
    const cpes = [
      {
        part: 'a', vendor: 'vendor', product: 'application', version: '2.4.1',
        versionStartIncluding: null, versionStartExcluding: null,
        versionEndIncluding: null, versionEndExcluding: null,
      },
      {
        part: 'a', vendor: 'vendor', product: 'application', version: null,
        versionStartIncluding: '1.0', versionStartExcluding: null,
        versionEndIncluding: null, versionEndExcluding: '2.4.2',
      },
    ];
    assert.deepEqual(toVulnerabilityEvent(row, 'nvd', cpes), {
      vulnerabilityId: 42, cveId: 'CVE-2026-1234', severity: 'HIGH',
      description: null, source: 'nvd',
      cvssScore: null, published: null,
      cpes: [
        'cpe:2.3:a:vendor:application:2.4.1',
        'cpe:2.3:a:vendor:application:* (>= 1.0, < 2.4.2)',
      ],
      cpeCount: 2,
    });
  });

  it('caps the CPE summary and reports the true count before the cap', () => {
    const row = Object.assign(new CveEntity(), { id: 42, cveId: 'CVE-2026-1234', severity: null, description: null });
    const cpes = Array.from({ length: CPE_SUMMARY_LIMIT + 2 }, (_, index) => ({
      part: 'a', vendor: 'vendor', product: `product-${index}`, version: '1.0',
      versionStartIncluding: null, versionStartExcluding: null,
      versionEndIncluding: null, versionEndExcluding: null,
    }));
    const payload = toVulnerabilityEvent(row, 'nvd', cpes);
    assert.equal(payload.cpeCount, CPE_SUMMARY_LIMIT + 2);
    assert.equal(payload.cpes?.length, CPE_SUMMARY_LIMIT);
    assert.ok(payload.cpes?.every((entry) => entry.startsWith('cpe:2.3:a:vendor:product-')));
  });
});

describe('formatCpeEntry', () => {
  it('renders a versioned entry as a plain CPE string', () => {
    assert.equal(
      formatCpeEntry({
        part: 'a', vendor: 'nginx', product: 'nginx', version: '1.26.3',
        versionStartIncluding: null, versionStartExcluding: null,
        versionEndIncluding: null, versionEndExcluding: null,
      }),
      'cpe:2.3:a:nginx:nginx:1.26.3',
    );
  });

  it('annotates the version bounds when the entry has no exact version', () => {
    assert.equal(
      formatCpeEntry({
        part: 'o', vendor: 'linux', product: 'kernel', version: null,
        versionStartIncluding: null, versionStartExcluding: null,
        versionEndIncluding: '5.15.99', versionEndExcluding: null,
      }),
      'cpe:2.3:o:linux:kernel:* (<= 5.15.99)',
    );
  });

  it('keeps a bare versionless entry as a wildcard version', () => {
    assert.equal(
      formatCpeEntry({
        part: 'a', vendor: 'x', product: 'y', version: null,
        versionStartIncluding: null, versionStartExcluding: null,
        versionEndIncluding: null, versionEndExcluding: null,
      }),
      'cpe:2.3:a:x:y:*',
    );
  });
});
