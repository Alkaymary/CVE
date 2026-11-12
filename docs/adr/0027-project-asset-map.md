# ADR-0027 - The project overview shows an asset map

Status: accepted, 2026-11-05.

## Context

The overview answered "how much" (assets, criticals, findings, agenda) but not "which
assets, and how do they relate". Operators record a hierarchy in `assets.parent_asset_id`
(the asset form writes it, and the topology surface reads it), and a project such as
`ASM-001` is two roots with six and ten children. That structure was invisible unless the
operator opened the Assets tab and read the parent column.

## Decision

The overview payload carries the project's assets as a nested forest, and the screen draws
it as a tree.

- **Source:** `assets.parent_asset_id`, read with the same `find({ projectId })` the
  overview already performs. The map shows the structure an operator recorded rather than
  guessing one from host names, which would be wrong for a domain that is not a subdomain.
- **Shape:** `ProjectOverview.assetTree: ProjectAssetNode[]`, with `children` nested rather
  than referenced by id. Each node carries id, name, url, criticality, status,
  `parentAssetId`, open findings and confirmed findings, taken from the same exposure
  summary the figures above use, so a badge cannot disagree with a KPI.
- **Broken links cannot hide an asset.** A row whose parent is missing, belongs to another
  project or forms a cycle becomes a root. After attaching, any node not reachable from a
  root is promoted to a root as well, so every asset in the project appears exactly once.
  A cycle is detected by walking the parent chain with a visited set, not by trusting the
  data.
- **Rendering:** an SVG node-link graph, one figure per root: the root on the left and its
  descendants in columns to the right, joined by curves. Each node prints the asset name, its
  host, and the confirmed findings split by severity (`C H M L`) taken from
  `ExposureSummary.assetSeverity[].confirmedBySeverity`; only a version-proven match is
  counted, so a "possible" lead never appears in those four numbers. Nodes are real anchors,
  so the graph is keyboard reachable and every label is announced. The drawing mirrors in
  Arabic (root on the right) while the host labels stay left-to-right inside their cards.
- **Placement:** the map fills the top row and the right rail carries the severity mix first,
  then the four figures (assets, critical, high, all findings) as a compact two-column grid.
  Below 1200px the rail moves above the map so a phone reads the summary first. The findings
  table and the agenda share the row beneath.
- **Canvas:** the map lives in a fixed-height viewport that scrolls, with zoom out / in / fit
  controls and a live percentage. Nodes are drawn 1:1 (180x48), the canvas is scaled with a
  transform, and a sizer carries the scaled bounds so the scrollbars follow the drawing instead
  of the drawing shrinking to fit. The default is 90%; a phone fits it on first load.
- **Scale:** a root group renders at most eight children and the map at most four roots. A
  longer branch ends with a link to the Assets tab that states how many rows are not drawn,
  so the card is never a silent subset of the project.
- **Read-only and scoped:** the map is part of `GET /projects/:id/overview` under
  `projects:view`; it adds no route, no permission and no write.

## Consequences

- Moving an asset in the hierarchy changes the map with no extra endpoint. Re-parenting is
  the asset update path that already exists.
- A project with a very wide flat inventory shows the first eight children per root and
  links to the full list; the alternative - a thousand-row SVG - would defeat the purpose.
- The Assets tab remains the place to edit the hierarchy; the map is a reading of it.

## Alternatives considered

- **Nested list with CSS connectors.** The first cut. It reflows for free, but it reads as a
  table of contents, not a graph, and a deep branch pushes the page down instead of staying
  inside a canvas the reader can navigate.
- **SVG without zoom.** It looked right until a wide project made the drawing unreadable at
  card width; the canvas controls are what keep it usable at any size.
- **Reuse the topology surface.** The topology module models containers and services for the
  attack surface; a project map that borrowed it would show a different hierarchy than the
  assets the project actually owns.
- **Group by registrable domain on the client.** Rejected as the primary source: it guesses
  a structure and would contradict the recorded parent links.
