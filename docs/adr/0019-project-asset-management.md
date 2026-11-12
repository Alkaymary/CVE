# ADR-0019 — Project and asset management direction

- Status: accepted
- Date: 2026-11-02
- Related: ADR-0014, ADR-0015, ADR-0016, `docs/product/project-asset-management.md`

## Context

CVEM already holds a department-scoped project record, a central asset inventory and
an exposure/matching pipeline. The product needs a coherent model for security
projects: owners and team, assets shared across projects, subdomains and services,
exposure separate from findings and vulnerabilities, evidence, remediation and an
agenda. The question was where to aim: inventory only, attack-surface management
with project management, or a full PTaaS platform.

## Decision

1. Aim at **ASM + Project Management**, designed so PTaaS is a later expansion rather
   than a rewrite.
2. Keep **one central asset inventory**; projects link to assets through
   `project_assets` so an asset is never duplicated across projects.
3. Keep **people** (business contacts) separate from **users** (accounts), and
   project membership separate from department membership.
4. Keep **exposure**, **finding**, **vulnerability**, **evidence** and
   **remediation** as distinct records with explicit links.
5. Model **subdomains, DNS records, IP addresses, services and technologies** as
   entities, because scanners and evidence attach to them.
6. All new tables are tenant tables in the department schema, following ADR-0016.

## Consequences

- `assets.project_id` becomes transitional: it is backfilled into `project_assets`
  and dropped after the UI and matcher read from the link table.
- Every project surface checks two layers: the department permission and the
  project role; neither may widen the other.
- The phases in `docs/product/project-asset-management.md` are the delivery plan;
  Phase 0 is this ADR and the PRD, Phase 1 is project identity, owners and team.
- The existing exposure pipeline keeps producing findings; manual exposures and
  pipeline findings must share one lifecycle when Phase 3 lands.
