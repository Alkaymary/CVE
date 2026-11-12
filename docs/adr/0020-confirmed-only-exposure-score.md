# 0020 — The exposure score counts confirmed findings only

- **Status:** Accepted
- **Date:** 2026-11-03
- **Scope:** `src/modules/exposure/exposure.service.ts` (`buildSummary`), `public/app.js` (exposure KPI)
- **Amends:** ADR-0001 sections 3 and 4

## Context

ADR-0001 gave a `possible` match a certainty factor of `0.4` inside the finding
weight, so unverified leads contributed 40% of a confirmed finding to the
headline score. On this deployment the project `MENTA ISSUER` (project 18) held
1,489 open findings of which **15 were confirmed** and 1,474 were possible:

| Reading | Value |
| --- | --- |
| Headline score | **749 / 1000, band `critical`** |
| Burden per asset | **1,301.82** (above the 0–1000 scale) |
| Confirmed rate shown beside it | **1%** (15 / 1,489) |

Two things made that incoherent rather than merely severe:

1. The reported "mean burden per asset" exceeded the maximum of the scale it
   describes, because it averaged raw weight while the score averages a
   saturated value.
2. The asset detail page (`AssetsService.computeAssessment`) already scores
   exposure from **version-confirmed findings only**. The same word meant two
   different rules depending on the screen.

A host with 737 possible findings and nothing confirmed therefore showed
`1000 / critical` in the portfolio and a near-zero score on its own page. The
headline was measuring the size of the lead backlog, not proven exposure.

## Decision

**The exposure score is computed from confirmed findings only.**

- `buildSummary` accumulates weights per asset from rows where
  `confirmed === true`. The headline is still the mean of the per-asset
  saturated scores, now over assets that hold at least one confirmed finding.
- `exposurePerAsset` is the mean confirmed weight of those assets, so it stays
  the raw input to the same score and can no longer exceed 1,000.
- `topAssets` lists assets with confirmed exposure, ranked by that score, and
  reports the confirmed finding count it is ranked by.
- `possible` findings are **not removed**. They stay in `findings.total`,
  `findings.possible`, `bySeverity`, `byStatus`, `assets.atRisk`, the severity
  donut, the trend and every finding row and filter on the page.
- Per-finding `weight`, `priority` and `band` are unchanged: a lead is still
  ranked at 0.4 of its severity so an analyst can work the possible backlog.
  `CERTAINTY_FACTOR` keeps its meaning; it no longer feeds the headline.

The UI states the scope in the KPI sub-line (`confirmed only` /
`المؤكدة فقط`) and the empty top-assets copy now says no asset carries a
confirmed finding, instead of claiming there are no open findings.

## Consequences

- The headline answers one question: *how exposed are the hosts where we have
  proven a vulnerable version?* A large unverified backlog no longer paints the
  estate as critical.
- The number can be low while the findings count is high. That gap is now the
  product signal it should have been — it measures verification progress, and
  the existing confirmed-rate KPI reports it explicitly.
- Because the mean runs over confirmed assets, an asset whose findings are all
  possible contributes nothing to the portfolio score. It remains visible in the
  at-risk count, the table and the severity mix.
- Project 18 after the change: **234 / 1000, band `medium`** (Menta WEB 247,
  www.menta.ae 220), with the same 1,489 findings and 15 confirmed.
- A future "lead score" can rank possible exposure on its own without
  reintroducing it into this number.

## Alternatives rejected

- **Keep 0.4 on the headline.** That is the status quo this ADR replaces: with
  1,474 unverified rows it reports `critical` regardless of what is confirmed.
- **Cap the possible contribution per asset.** Still arbitrary, still lets a
  large lead backlog decide the band, and harder to explain than "confirmed
  only".
- **A second "possible score" KPI now.** Doubles the headline without changing
  the verification behaviour; the confirmed/possible split and confirmed rate
  already report the backlog.
- **Drop possible findings from the page.** Destroys real work in the worklist
  and hides the reason the queue is large.
