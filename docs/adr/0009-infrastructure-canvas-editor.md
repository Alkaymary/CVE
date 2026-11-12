# ADR-0009: Infrastructure canvas editor

- **Status:** Accepted (implemented)
- **Date:** 2026-10-27
- **Scope:** `src/modules/topology/`, the infrastructure canvas UI, and its additive schema
- **Related:** [ADR-0003](0003-layer2-layer3-boundary.md), [ADR-0008](0008-asset-activity-history.md)

## Context

The Infrastructure page showed topology nodes on a zoomable surface, but editing was
not a full workspace: element creation depended on forms/prompts, freeform notes and
shapes were unsupported, and the current `topoEditable` path left the screen in
read-only mode. The user asked for a Canva-like editor while retaining the real CVEM
asset hierarchy.

## Decision

- Keep containers, services, tasks, assets, and their relationships as authoritative
  domain data. Continue using the topology and asset APIs for them; canvas placement
  is persisted in the existing `x`/`y` fields.
- Add a small separate `topology_canvas_items` table for freeform text, notes,
  rectangles, ellipses, and raster images. These are annotations/presentation elements and must not
  be misrepresented as infrastructure entities or influence exposure calculations.
- Persist each freeform element independently with a bounded kind, content, position,
  dimensions, semantic tone, and timestamps. Expose authenticated list/create/update/
  delete endpoints under `/api/topology/canvas-items`.
- Persist `display_scope` on containers and services (`self`, container with services,
  or descendants) so the graph can represent one node or its selected hierarchy branch.
- Persist canvas groups separately from their members. Grouping is visual only; group
  transforms atomically move/scale the member coordinates and dimensions without
  changing their domain relationships.
- Keep one shared, fixed identity card in `topology_canvas_settings` with logo, name,
  representation name, live asset total, and last-updated time. Image data is reduced
  in the browser, limited to PNG/JPEG/WebP raster data, and signature-checked before
  storing; SVG and remote image URLs are not accepted.
- Present the workspace as a compact toolbar, element library, open canvas, and
  contextual inspector. Support click-to-add and drag/drop, moving and editing
  elements, moving assets onto real service/task nodes, drawing explicit links,
  multi-selection, select-all, group/ungroup, group resizing, zooming, panning,
  fit-to-content, display-scope selection, image upload, and grid visibility. Keep the
  canvas report mode.
- Apply `scripts/migrate-topology-canvas-items.sql` and
  `scripts/migrate-topology-canvas-editor-v2.sql` when `DB_SYNC=false`; both are
  additive and safe to re-run.

## Consequences

- Real CVEM hierarchy edits remain API-backed; freeform visuals are stored separately
  and have no effect on asset lifecycle or security scoring.
- Display scope affects graph visibility only. Grouping and the fixed identity card
  do not reparent assets or change exposure.
- Existing infrastructure records remain untouched. Before the migration is applied,
  freeform item endpoints are not available; existing hierarchy data can still load.
- The database currently has one shared topology workspace, consistent with the
  existing shared topology model; per-user boards are outside this change.

## Verification

- Focused API/service tests cover safe item defaults and missing-item behavior.
- Browser verification covers add, drag/drop, edit, delete, connections, persistence,
  responsive behavior, keyboard operation, and Arabic/English rendering.
- Rebuild and health-check the `app` Docker service after applying the migration.
