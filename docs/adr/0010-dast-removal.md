# ADR-0010: DAST removal

- **Date:** 2026-10-28
- **Status:** Accepted
- **Scope:** `src/modules/dast/`, `src/core/events/operational-events.ts`, `src/modules/delivery/webhook-events.ts`, `src/config/configuration.ts`, `docker-compose.yml`, `.env.example`, `public/` (`app.js`, `vault-page.js`, `styles.css`, `index.html`), documentation.

## Context

CVEM shipped a DAST layer built on OWASP ZAP: a scan engine with passive and
authorized active modes, browser recording, encrypted authentication Vaults, and
scan verdicts feeding the asset detail and history views. The operator decided
the product no longer performs dynamic scanning, so the entire capability is
removed from the product surface.

## Decision

1. Delete `src/modules/dast/` and its registration in `AppModule`. No other
   module depends on it; the layer boundary with `tech-detection` is unchanged.
2. Remove the DAST operational events (`scan.created`, `vault.created`) from
   `src/core/events/operational-events.ts` and their webhook event definitions
   from `src/modules/delivery/webhook-events.ts`. The delivery layer keeps its
   EVENT + OPERATION matrix for the remaining sync, auth, user, corpus and
   resource events.
3. Replace the `dast` configuration block with a single application-level
   `encryption.secretKey` read from `ENCRYPTION_SECRET_KEY`. The Telegram
   secret box previously reused `DAST_SECRET_KEY` for bot-token encryption;
   it now reads the generic key. Existing deployments must set
   `ENCRYPTION_SECRET_KEY` to the previous `DAST_SECRET_KEY` value so stored
   Telegram credentials remain decryptable. This is documented in
   `.env.example` and `README.md`.
4. Remove the ZAP service and the `zapdata` volume from `docker-compose.yml`.
5. Remove the frontend DAST surface: the DAST / CHECK navigation entry, the
   scan center route (`#testing`), the smart-testing panel on the exposure
   page, the DAST report route (`#dast/:id`), the DAST, Scans and Vault tabs on
   the asset detail workspace, the Vault editor page (`vault-page.js`), scan
   notifications, and scan/Vault/authentication rendering in the asset activity
   history (translations, filters, icons, detail rows and report links).
6. Existing database data is retained. The `scan_profiles`, `scan_runs`,
   `dast_engine_runs`, `dast_auth_profiles` and `dast_vault_secrets` tables are
   left in place and no rows are deleted; findings that were produced by DAST
   remain visible as ordinary findings on their assets. The asset-activity
   history continues to store and serve previously recorded `scan`, `vault` and
   `authentication` rows, but the UI no longer renders dedicated detail layouts
   for them.

## Consequences

- The product no longer performs dynamic scanning; asset verification remains
  available through live technology detection and the optional AI analysis.
- `ENCRYPTION_SECRET_KEY` replaces `DAST_SECRET_KEY`; see the migration note
  above for existing deployments.
- ZAP-related environment variables (`ZAP_*`, `DAST_*`) are obsolete and were
  removed from `.env.example` and `docker-compose.yml`.
- The `security-lab/` directory remains on disk but is no longer referenced by
  the documentation or the product.
