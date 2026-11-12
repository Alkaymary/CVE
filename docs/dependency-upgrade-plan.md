# Dependency upgrade plan

`npm audit --omit=dev` on 2026-11-11 reports **15 advisories (5 high, 10 moderate, 0 critical)**, every one of them transitive. None is exploitable remotely today while the API is bound to `127.0.0.1`, but each becomes reachable the moment CVEM is exposed, so this is a required upgrade before production, not an optional one.

## A non-breaking path found (2026-11-12)

A second look at the registry shows every vulnerable transitive dependency has a
patched release **within its own major version**, which means most — possibly all —
advisories can be resolved with npm `overrides` instead of the breaking NestJS 12 /
TypeORM 1.x move:

| Dependency | Current vulnerable | Same-major fix |
|---|---|---|
| `body-parser` | ≤1.20.8 | `1.20.9` |
| `multer` | ≤2.4.0 | `2.5.0` |
| `lodash` | ≤4.17.23 | `4.18.1` (see caution) |
| `file-type` | ≤21.3.1 | `21.3.4` |
| `glob` | ≤14.0.1 | `14.0.5` |
| `minimatch` | ≤11.0.0 | `11.0.8` |

**Caution before applying:** `lodash`'s public releases stopped at `4.17.21` for
years, so a `4.18.1` on the registry must be verified as a legitimate security
release and not a squatted or compromised version before it is pinned. The other
five are ordinary patch/minor bumps from the projects' own release lines.

The override path is preferred and should be executed first: apply the overrides,
`npm install`, run `typecheck`, `build`, the full suite and both integration suites,
then `npm audit --omit=dev` again. Only the advisories that an override cannot reach
(if any) justify the breaking major upgrade in the sequence below.

## Result after applying the overrides (2026-11-12)

The eight overrides were applied and shipped. `npm audit --omit=dev` went from
**15 advisories (5 high, 10 moderate)** to **1 moderate advisory (4 dependency paths)**:

- Resolved: `body-parser` (1.20.9), `multer` (2.5.0), `lodash` (4.18.1),
  `file-type` (21.3.4), `glob` (14.0.5), `minimatch` (11.0.8), `qs` (6.17.1),
  `uuid` (11.1.1). `lodash@4.18.1` was verified as published by `jdalton` against the
  official `lodash/lodash` repository.
- `typecheck`, `build` and the full suite (549 tests) pass, and the rebuilt image
  resolves every override (`npm ls ... overridden`).
- Remaining: `@nestjs/core` ≤11.1.17 output-injection (GHSA-36xv-jgw5-4q75), moderate,
  reachable only through the `@nestjs/*` major to 12. The application does not reflect
  raw untrusted text through the affected downstream path, and the API is loopback-only,
  so this is scheduled rather than urgent — it stays the one item that needs the
  breaking NestJS 12 move below if and when it is required.

## The advisories and their chain

| Severity | Package (range) | Advisory | Reached through |
|---|---|---|---|
| high | `body-parser` ≤1.20.8 | DoS via invalid `limit` and via trailing bytes after compressed body | `@nestjs/platform-express` |
| high | `multer` ≤2.4.0 | multiple DoS (recursion, cleanup, field-name amplification) | `@nestjs/platform-express` |
| high | `lodash` 4.0.0–4.17.23 | `_.template` code injection; prototype pollution in `_.unset`/`_.omit`/`_.pullAt` | `@nestjs/config` |
| moderate | `@nestjs/core` ≤11.1.17 | output injection | `@nestjs/platform-express`, `@nestjs/schedule`, `@nestjs/typeorm` |
| moderate | `file-type` 13.0.0–21.3.1 | infinite loop on malformed ASF; ZIP decompression bomb | `@nestjs/common` |
| moderate | `glob` 9.0.0–14.0.1 | AbortSignal cancellation bypass | `typeorm` |
| moderate | `minimatch` 7.0.0–11.0.0 | globparts amplification | `typeorm` → `glob` |

The upload path is live: agenda message attachments and DOCX/report generation use `multer` and `file-type`, so the two `high` DoS families describe the actual feature surface, not a hypothetical.

## Why there is no quick fix

Every remediation is `npm audit fix --force`, which jumps major versions and breaks the public API in use:

- `typeorm` 0.3 → 1.x (the `DataSource`/`Repository` surface and connection options change),
- `@nestjs/*` 10 → 12 (decorator/guard/platform changes),
- `@nestjs/config` 1 → 12 (new loader contract).

A forced upgrade in one commit would break more than it fixes. The upgrade is therefore sequenced and verified per group.

## Sequence

1. **Baseline.** Pin the current working set, confirm `typecheck`, `build` and the full suite are green (543 tests / 0 failures / 1 skipped as of the hardening work). The suite is the rollback signal for every later step.
2. **TypeORM first, alone.** Upgrade `typeorm` to the newest 0.3.x that resolves `glob`/`minimatch` if one exists; otherwise plan the 0.3→1.x move as its own step with the entity/connection changes reviewed against `src/core` and every module that builds a `DataSource` (`app.module.ts`, `core/tenancy/`, `src/tools/migrate.ts`, `src/tools/rotate-two-factor-key.ts`).
3. **NestJS platform second.** `@nestjs/platform-express` and `@nestjs/common` together (they move in lockstep), which resolves `body-parser`, `multer`, `file-type` and the `@nestjs/core` chain. Re-check `main.ts`, the global guard/filter/interceptor wiring, and the upload DTOs.
4. **Config and schedule.** `@nestjs/config` and `@nestjs/schedule` resolve the `lodash` advisory and any remaining `@nestjs/core` dependency.
5. **Verify each group, in a disposable database:** `typecheck`, `build`, full suite, both integration suites against `cvem_itest`, then a boot + `/api/health/ready` + one sign-in + one webhook test send. Roll back that group from `package-lock.json` if anything regresses, before starting the next.

## Acceptance

- `npm audit --omit=dev` reports 0 high and 0 critical; moderates are documented or resolved.
- All 543 tests, both integration suites, and a live boot/health/login check pass on the upgraded tree.
- No change to the public `/api` contract; the UI still consumes the same endpoints.
