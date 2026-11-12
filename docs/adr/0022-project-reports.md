# ADR-0022 - Project reports as one document model with two renderers

- Status: accepted
- Date: 2026-11-03
- Related: ADR-0016, ADR-0019, ADR-0021, `docs/product/project-asset-management.md`

## Context

A security project has to be able to issue a document: an alert about assessment
authorization, and a full snapshot of the asset inventory. The product asked for
PDF and DOCX, Arabic and English, and daily, weekly or monthly coverage.

Two renderers producing the same report is where printed documents usually start
disagreeing: a total computed in the HTML template and a different one computed in
the DOCX builder drift as soon as either changes. Nothing in the platform needed a
stored report, and a stored report would immediately look like an official record
that the data had outgrown.

## Decision

1. **One model, two renderers.** `ReportDocument` (meta plus numbered sections of
   typed blocks) is assembled once by `ProjectReportService`. `report-html.ts` prints
   it to HTML and Chromium prints that to PDF; `report-docx.ts` prints the same blocks
   to DOCX. `ReportBlock` is a closed union (`paragraph`, `subheading`, `facts`, `list`,
   `table`, `callout`), so a new block type is a deliberate change in both renderers
   rather than markup the DOCX silently drops.
2. **Nothing is stored.** A report is generated on demand from the same queries the
   project tabs use, so an old download cannot be mistaken for the current state.
3. **Two kinds, one catalog.** `assessment_alert` and `inventory_detail`. The catalog
   endpoint returns the labels, the resolved windows and the scope counts, so the tab
   never computes a date or a number the server would print differently.
4. **Periods are UTC days.** `daily`, `weekly` and `monthly` mean the last 1, 7 and 30
   UTC days including today, resolved once and printed on the cover and in the body.
5. **The document is a document.** Cover page with identity, a declaration page with
   the same facts plus a signature block, a contents list without page numbers (the
   footer carries `page / total`), and sections numbered once.
6. **The assessment alert carries the evidence, not only the paperwork.** Besides the
   engagements needing action and the exposure of the scoped assets, it prints, per
   asset, the technologies recorded against that asset and the version each detector
   reported, then names every technology whose version is missing. A technology with no
   version is a gap: it can neither confirm nor exclude an advisory (ADR-0021), so the
   alert states it as a data gap instead of ranking it.
7. **Access is the existing permission model.** `reports:view` reads the catalog,
   `reports:export` produces a file, and every export is audited as
   `project.report.export` with the project, kind, period, format and language.

## Consequences

- Bounds are part of the model: 200 table rows, 25 detail blocks, 25 assets in the
  per-asset technology section, 20 technology rows per asset, 12 names inline. Every
  cut prints the limit and the real total, so a truncated document never reads as a
  complete one.
- Arabic output needs a font in the runtime image (`fonts-noto-core`) and the date
  ranges are wrapped in LRI/PDI so a range such as `2026-10-28 - 2026-11-03` cannot be
  reordered by the bidi algorithm.
- Tables are sized from their content (`docxColumnWidths`) rather than equally, because
  an equally split eight-column table breaks headers mid-word in Word.
- The project row is control-plane data while assets follow the department schema, so
  the report service resolves the project with a scoped lookup and falls back to the
  control table. That is a compatibility shim for the open tenancy defect recorded in
  `docs/product/project-asset-management.md`, not a second source of truth.
- Reports are read-only outputs: they never mutate the project, and a report generated
  during an incomplete detection run states the gap rather than hiding it.
- Paging and emphasis belong to the model, not to a stylesheet edit: a `page-break`
  block starts a new printed page in both renderers, each numbered section starts on a
  fresh page, and a record inside a section owns its own page. A table row can be
  `flaggedRows`, printed with a red band and red text while the cell keeps saying what
  is missing, so colour is never the only signal and a monochrome print still reads.

## Design revision (2026-11-05)

The printed sheet moved to the issued report design while the document model stayed the
same, so the numbers, the sections and the DOCX are untouched.

- The cover is a navy gradient panel with a ring motif, the department mark and name, the
  classification and document id, the title and the project, a four-figure strip and a
  meta row. The four figures come from `meta.coverStats`, which the service fills from the
  same snapshot the sections print, so a headline number cannot disagree with the body;
  a document without `coverStats` falls back to its first figures grid.
- `ReportStat` gained an optional `tone` (`hot` for the findings count, `accent` for the
  exposure score). Tone is printed as a tinted surface with a full hairline border, never
  a coloured bar on one side, which the house rules forbid.
- Section headings carry a numbered badge and a rule; facts are a labelled grid; tables
  keep the ruled, zebra style and drop to a compact scale at seven columns or more.
- The running header is a gradient rule at the paper edge plus the department identity and
  the project/document id; the footer keeps `classification | id` and the page counter.
  Chromium prints both templates on every page, so the counter is the only page number and
  the contents page lists numbered sections without a guessed page.
- Arabic: the page counter, dates and scores are isolated left-to-right, and a Latin
  project name is isolated without moving it off the right edge.
- The DOCX keeps the plain Word layout. It is generated from the same model and carries
  the same content, but the cover art, the tinted figures and the running rule are print
  features; pretending otherwise would produce a Word file that only looks right once.

