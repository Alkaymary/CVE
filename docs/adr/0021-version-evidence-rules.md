# 0021 — Version evidence rules for confirmed exposure

- **Status:** Accepted
- **Date:** 2026-11-03
- **Scope:** `src/common/version.util.ts` (`versionMatches`), `src/modules/tech-detection/tech-detect.service.ts` (fingerprint version extraction)
- **Relates to:** ADR-0001 (scoring model), ADR-0020 (confirmed-only exposure score)

## Context

Project 19 (`WAILD QI`, workspace 11) reported **17 open findings** and
**4 certain**. The four certain rows were all false positives:

| Asset | Detected version | Confirmed CVE | CVE year | Why it matched |
| --- | --- | --- | --- | --- |
| `careers.dz.iq` | PHP 8.3.36 | CVE-2007-2728 | 2007 | CPE version `-` |
| `careers.dz.iq` | PHP 8.3.36 | CVE-2007-4596 | 2007 | CPE version `-` |
| `careers.dz.iq` | PHP 8.3.36 | CVE-2007-3205 | 2007 | CPE version `*` |
| `QI Waild` | jQuery 3.6.4 | CVE-2007-2379 | 2007 | CPE version `-` |

`versionMatches` treated the three wildcard spellings of the CPE version field
as one case:

```ts
if (!cpeVersion || cpeVersion === '*' || cpeVersion === '-') return true;
```

CPE 2.3 defines them separately: `*` is **ANY** (the attribute exists but any
value applies), `-` is **NA** (the attribute does not apply). Collapsing NA into
ANY means a CPE that names no version at all confirms every version, so a 2024
PHP build inherits three 2007 vulnerabilities. Confirmed findings carry the
headline score, so this fabricated exposure directly moved the number.

The opposite failure sat in the same project. 13 findings were only `possible`,
and 7 of them were Bootstrap on `qi.iq`, whose page ships
`bootstrap@4.3.1/dist/css/bootstrap.min.css`. The fingerprint regex only
understood `bootstrap-4.3.1.min.css`, so the version was recorded as `null` and
no Bootstrap finding could ever be confirmed — a real, versioned technology
scored as an unverifiable lead.

## Decision

**A specific version is confirmed only by evidence about that version.**

1. `versionMatches` returns `false` when the CPE version is `-`. NA is the
   absence of a version, not a claim about every version. `*` and an absent
   version keep their ANY meaning, because NVD does publish all-version
   configurations that way.
2. A bounded range (`versionStartIncluding` … `versionEndExcluding`) still
   decides on its own; the `version` field is ignored when bounds exist, as
   before.
3. The fingerprint engine extracts a version from the library's own asset path:
   `name@1.2.3/...`, `name/1.2.3/...`, `name-1.2.3.min.(css|js)`. Only an
   explicit version segment counts. A `?ver=` query parameter is **not**
   evidence: WordPress and CMS themes stamp their own version there, so trusting
   it would confirm a library version the page never declared.

## Consequences

- Settled readings, measured on the running container after the detection pass
  that followed this change (`GET /api/projects/:id/exposure`):
  project 19 = **15 findings, 0 confirmed / 15 possible, exposure score 0,
  0 per asset**; project 18 = **1,489 findings, 3 confirmed / 1,486 possible,
  exposure score 52, 6.38 per asset**. Intermediate readings taken right after
  the rule change (project 19: 17 findings, 1 confirmed / 16 possible, score 28;
  project 18: 1,489 / 15 / 1,474, score 234) are superseded by these. The 17 -> 15
  drop on project 19 is a stored-evidence change, not a rule change: the
  re-detection at 2026-11-03 10:33 UTC no longer records PHP on asset 484, so the
  explicit ANY-version PHP entry (CVE-2007-3205) no longer matches anything. The
  three NA-CPE confirmations that motivated this ADR are gone from both projects.
  On project 18 the confirmed count fell from 15 to 3 across the same pass, which
  matches the rule: a CPE that names no version (`-`) no longer confirms.
- Existing rows are not rewritten on read. A finding's certainty is recomputed
  from current evidence, so the correction is immediate without a migration.
- The next successful detection of `qi.iq` records Bootstrap 4.3.1. Its seven
  4.x CVE leads are then re-evaluated against real ranges and pruned only by the
  existing match-set rule, never by this ADR. Measured caveat: the detection that
  ran after this change (2026-11-03 10:33 UTC) still stores Bootstrap **without**
  a version on asset 484, even though running the fingerprint engine against the
  live HTML returned `4.3.1`. So the asset-path rule is in place and tested, but
  the stored evidence for this host does not yet carry the version; its 4.x leads
  therefore remain `possible` until a detection pass actually captures it.
- Detection gains a version for npm/CDN asset paths across every library that
  uses them; only jQuery and Bootstrap are wired to the helper today because
  they are the two whose CPE identity feeds findings.
- `possible` is now more honest: it means "the version is unknown or was not
  declared", not "the range said maybe".

## Alternatives rejected

- **Age heuristics** ("ignore CPEs older than N years"): a 2007 CVE can still be
  live on an unpatched host, and the rule would need an arbitrary cut-off.
- **Treat `*` as unconfirmed too**: contradicts NVD's meaning for ANY and would
  silently drop legitimate all-version vulnerable configurations.
- **Trust `?ver=`**: cheap, but it confirms a version the library never declared.
- **Delete the four confirmed rows**: certainty is derived, not stored; deleting
  findings would hide the evidence problem instead of fixing it.
