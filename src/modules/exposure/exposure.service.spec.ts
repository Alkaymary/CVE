import { test } from 'node:test';
import * as assert from 'node:assert/strict';
import { Repository } from 'typeorm';
import { AssetEntity, AssetStatus } from '../../core/entities/asset.entity';
import { AssetTechEntity } from '../../core/entities/asset-tech.entity';
import { AssetVulnEntity, VulnStatus } from '../../core/entities/asset-vuln.entity';
import { CpeEntity } from '../../core/entities/cpe.entity';
import { ExposureService } from './exposure.service';

/**
 * The headline exposure score answers "how exposed is a typical host" from
 * version-confirmed findings only (ADR-0020). Possible matches are unverified
 * leads: they stay in every count and in the findings table, but they must not
 * inflate the score. This fixture has one confirmed finding and two possible
 * ones so a regression to "all open findings" changes the number.
 */
function buildService() {
  const assets = [
    {
      id: 1,
      name: 'Web',
      url: 'https://web.example',
      criticality: 'high',
      status: AssetStatus.ACTIVE,
      vendor: null,
      product: null,
      version: null,
    },
    {
      id: 2,
      name: 'Store',
      url: 'https://store.example',
      criticality: 'medium',
      status: AssetStatus.ACTIVE,
      vendor: null,
      product: null,
      version: null,
    },
  ] as unknown as AssetEntity[];

  const techs = [
    { assetId: 1, matchable: true, version: '1.0', vendor: 'acme', product: 'widget' },
    { assetId: 2, matchable: true, version: '1.0', vendor: 'acme', product: 'widget' },
  ] as unknown as AssetTechEntity[];

  // CVE ids are the numeric primary keys, because `confirmed` compares the
  // finding's foreign key with the cve id carried by the CPE row.
  const cves = {
    101: { id: 101, cveId: 'CVE-2024-0001', severity: 'CRITICAL', cvssScore: 9.8, published: null, cwe: null },
    102: { id: 102, cveId: 'CVE-2024-0002', severity: 'HIGH', cvssScore: 8.1, published: null, cwe: null },
    103: { id: 103, cveId: 'CVE-2024-0003', severity: 'CRITICAL', cvssScore: 9.1, published: null, cwe: null },
  };

  const findings = [
    { id: 1, assetId: 1, cveId: 101, status: VulnStatus.OPEN, cve: cves[101] },
    { id: 2, assetId: 1, cveId: 102, status: VulnStatus.OPEN, cve: cves[102] },
    { id: 3, assetId: 2, cveId: 103, status: VulnStatus.OPEN, cve: cves[103] },
  ] as unknown as AssetVulnEntity[];

  // Only CVE 101 has a vulnerable CPE range that covers the detected version.
  const cpes = [
    {
      cveId: 101,
      vendor: 'acme',
      product: 'widget',
      version: '1.0',
      versionStartIncluding: null,
      versionStartExcluding: null,
      versionEndIncluding: null,
      versionEndExcluding: null,
      vulnerable: true,
    },
  ] as unknown as CpeEntity[];

  const assetRepo = { find: async () => assets } as unknown as Repository<AssetEntity>;
  const findingRepo = { find: async () => findings } as unknown as Repository<AssetVulnEntity>;
  const techRepo = { find: async () => techs } as unknown as Repository<AssetTechEntity>;
  const cpeQuery = {
    where: () => cpeQuery,
    andWhere: () => cpeQuery,
    getMany: async () => cpes,
  };
  const cpeRepo = { createQueryBuilder: () => cpeQuery } as unknown as Repository<CpeEntity>;

  return new ExposureService(assetRepo, findingRepo, techRepo, cpeRepo);
}

test('the exposure score counts confirmed findings only', async () => {
  const summary = await buildService().summary();

  // Asset 1 carries 10 (critical) x 1 (certainty) x 1.25 (high) x 1 x 0.9 = 11.25.
  // 1000 x (1 - e^(-11.25 / 120)) = 89.9 -> 89, and asset 2 has no confirmed
  // finding so it does not enter the mean.
  assert.equal(summary.exposureScore, 89);
  assert.equal(summary.band, 'low');
  assert.equal(summary.exposurePerAsset, 11.25);
});

test('possible findings stay in the counts but out of the score', async () => {
  const summary = await buildService().summary();

  assert.equal(summary.findings.total, 3);
  assert.equal(summary.findings.confirmed, 1);
  assert.equal(summary.findings.possible, 2);
  assert.equal(summary.findings.bySeverity.critical, 2);
  assert.equal(summary.findings.bySeverity.high, 1);
  assert.equal(summary.assets.atRisk, 2);
  assert.equal(summary.confirmedRate, 33);
});

test('the per-asset severity split counts the confirmed findings only', async () => {
  const summary = await buildService().summary();

  const web = summary.assetSeverity.find((row) => row.assetId === 1)!;
  const store = summary.assetSeverity.find((row) => row.assetId === 2)!;
  // The totals count every open finding; the split is the proof, so the two
  // possible findings never reach it.
  assert.equal(web.critical + web.high + web.medium + web.low, 2);
  assert.equal(web.confirmed, 1);
  assert.equal(
    web.confirmedBySeverity.critical + web.confirmedBySeverity.high
      + web.confirmedBySeverity.medium + web.confirmedBySeverity.low,
    1,
  );
  assert.equal(web.confirmedBySeverity.critical, 1);
  assert.equal(web.confirmedBySeverity.high, 0);
  assert.equal(store.confirmed, 0);
  assert.equal(store.confirmedBySeverity.critical + store.confirmedBySeverity.high, 0);
});

test('top assets rank by confirmed exposure and report the confirmed count', async () => {
  const summary = await buildService().summary();

  assert.equal(summary.topAssets.length, 1);
  assert.equal(summary.topAssets[0].assetId, 1);
  assert.equal(summary.topAssets[0].findings, 1, 'the Store host has only leads');
  assert.equal(summary.topAssets[0].score, 89);
  assert.equal(summary.topAssets[0].band, 'low');
});
