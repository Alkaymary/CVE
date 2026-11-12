# ADR-0024 - Issued reports are archived, with their bytes and a hash

- Status: accepted
- Date: 2026-11-04
- Amends: ADR-0022 (decision 2, "nothing is stored")
- Related: ADR-0016, ADR-0019, `docs/product/project-asset-management.md`

## Context

ADR-0022 made a report a rendering of the data at the moment it is asked for, and stored
nothing. That kept the platform honest about "current state", but it also meant an issued
document could not be produced again: re-running the export re-reads the inventory, so a
report handed to a client last week can no longer be reproduced as it was. A document that
was signed and sent has to exist as the bytes that were signed.

The product asked for a store of the exported reports. FreeRADIUS was considered and
rejected: it is an AAA server, not a document store, and bending it into one would add a
service that owns neither the files nor their access control.

## Decision

1. **Store the issued bytes, not a link.** A new tenant table `report_exports` keeps the
   file (`bytea`), the metadata that describes it (project, kind, period, format, language,
   title, filename, mime, size, covered window, issuer) and a `sha256` of the content.
   Cloned into every department schema and listed in `TENANT_TABLES`.
2. **Archive before responding.** `POST /projects/:id/reports` writes the archive row and
   only then returns the file. A report that cannot be recorded is not silently handed out.
   The audit entry carries the export id and the hash, so the trail and the archive can be
   cross-checked.
3. **A download reads the archive.** `GET /projects/:id/reports/exports/:exportId` returns
   the stored bytes with `attachment` and `nosniff`, never a fresh render. Re-generating is
   a new export with its own row and its own hash.
4. **Two permissions, as before.** Listing the archive is a project read (`reports:view`);
   pulling a stored file is another export (`reports:export`). Both resolve the project
   first, so an export id from another department is unreachable.
5. **The archive is bounded in the UI, not truncated in the database.** The list returns
   the newest 200 rows; the table keeps everything until a retention policy is decided.
6. **The tab shows it.** An "Issued reports" section lists filename, kind, period, format,
   language, size, issue time, issuer and the short hash, with a download button; a new
   export appends itself without a reload.

## Consequences

- The report is still a snapshot: the archive preserves what was issued, while a new
  export still reflects the data of that moment. The two ideas no longer contradict.
- Bytes live in PostgreSQL, like agenda attachments. The trade-off is storage for
  transactional safety and one backup; if volume grows, move the bytes to object storage
  behind the same row and keep the row as the authorisation and integrity record.
- There is no retention or deletion path yet. That is deliberate: deleting issued evidence
  needs an explicit policy, not a cleanup script.
- The hash is what makes the archive auditable; a re-download can be verified against it,
  and the same value appears in the audit metadata.
- FreeRADIUS stays out of the product. If AAA is ever needed for wireless or VPN access,
  it is a separate integration with its own ADR, not the report store.
