# 0001 — Exposure scoring model

- **Status:** Accepted
- **Date:** 2026-10-05
- **Scope:** `src/modules/exposure/` (`risk.ts`, `exposure.service.ts`)

## Context

CVEM stored vulnerabilities, assets and detected software separately, but had no way to
answer the question a vulnerability-management analyst actually starts with: *which of my
assets should I look at first, and how bad is my estate overall?*

Tenable's model was the reference for the vocabulary (Vulnerability / Finding / Asset /
Exposure), but Tenable's VPR and AEM are proprietary, peer-benchmarked numbers. We need a
score that is explainable, computable from data CVEM already has, and auditable — the
weights below are the whole algorithm, and every number in the UI can be traced to them.

## Decision

### 1. Finding weight

Each confirmed detection produces a `Finding` (`AssetVulnEntity`: one CVE against one
asset). Its weight is the product of five factors:

| Factor | Values | Rationale |
| --- | --- | --- |
| Severity | critical `10`, high `7`, medium `4`, low `1`, none `0` | CVSS-derived; compresses CVSS into a workable ratio |
| Certainty | confirmed `1`, possible `0.4` | A version match that was inferred, not seen, is worth far less than one that was verified |
| Asset criticality | critical `1.5`, high `1.25`, medium `1`, low `0.75` | The same CVE matters more on a production host than on a dev box |
| Status | open `1`, triaged `0.7`, mitigated/closed `0` | Triaged is still work; mitigated and closed findings are excluded from exposure entirely |
| Recency | ≤30 days `1.15`, ≤180 days `1`, older `0.85`, unknown `0.9` | Freshly exploited issues deserve attention; a decade-old finding is likelier to be unpatched-but-irrelevant |

Missing data is scored, not ignored: an asset with no criticality set is treated as
`medium` (factor `1`), and a CVE with no publication date gets `0.9`. An absent fact is
never treated as good news.

### 2. Finding priority (0–100)

`priority = weight / MAX_FINDING_WEIGHT × 100`, where `MAX_FINDING_WEIGHT = 10 × 1 × 1.5 × 1 × 1.15 = 17.25`.

Priority is deliberately *not* severity. A critical confirmed finding on a high-criticality
asset scores ~72 and lands in the `high` band; only a critical, confirmed, maximally
critical, brand-new finding reaches 100. The severity pill is shown separately in the UI so
the analyst never loses the raw CVSS signal.

### 3. Asset exposure score (0–1000)

`1000 × (1 − e^(−Σweights / 120))`, rounded. Saturating, so an asset with 200 findings
does not report 20,000, and the curve rewards dealing with the worst problems first.

> **Amended by [ADR-0020](0020-confirmed-only-exposure-score.md):** the sum only includes
> version-confirmed findings. `possible` findings keep their `0.4` weight for priority
> ordering, but they do not raise an asset or portfolio exposure score.

### 4. Portfolio exposure score (0–1000) — the headline

**The mean of the per-asset exposure scores of the assets that hold at least one
confirmed finding.**

> **Amended by [ADR-0020](0020-confirmed-only-exposure-score.md):** the mean runs over
> confirmed exposure only. Possible findings are still counted everywhere on the page,
> but they no longer move this number.

This is the metric that changed during implementation. The first version summed all weights
in the estate; it reported `1000/1000` on the first real dataset and carried no information
at all. Averaging per-asset scores answers the useful question — *how bad is a typical
exposed host here?* — and stays comparable whether the estate manages ten hosts or ten
thousand, because many clean assets pull the average down instead of saturating it.

Two consequences are accepted deliberately:

- A single catastrophic host cannot move the headline on its own. It still shows up first in
  `topAssets` at 994/1000, which is where an analyst will look.
- Adding clean assets does not raise the score, and removing findings from one host moves the
  headline only slightly. This is the intended trade: a stable, comparable headline over a
  dramatic one.

Current live value on this deployment, before ADR-0020 narrowed the headline to
confirmed findings: **385 / medium**, with the worst host at 994.

## Consequences

- **Explainable.** Every factor is in one file with the reasoning attached; no black box.
- **Cheap.** Computed from columns CVEM already stores; no new tables, no migrations.
- **Not comparable across estates.** There is no peer benchmark. This is a within-deployment
  triage ordering, and the UI must not imply otherwise.
- **Recency decay is a heuristic.** It does not know whether a CVE is known-exploited; CVSS
  alone drives severity. Adding KEV/EPSS flags later should raise a factor's weight, not
  replace the model.
- **Duplicate assets inflate nothing but distort per-asset averages.** The live data contains
  the same host registered as `bajat.net`, `https://www.bajat.net/` and
  `https://www.bajat.net/` — these are separate assets with identical findings. Hostname
  normalisation at asset creation is the fix and is **not** part of this ADR.

## Alternatives rejected

- **Sum of weights (first attempt).** Rejected: saturates immediately, useless headline.
- **Mean weight per at-risk asset, then saturate.** Rejected: still pinned near 1000 because it
  measures volume, not how bad each host is.
- **Simple count of critical+high findings.** Rejected: ignores certainty, criticality and age,
  so it cannot separate a production payment gateway from a forgotten dev container.
- **VPR / AEM.** Rejected as a target: proprietary, peer-dependent, and not reproducible here.