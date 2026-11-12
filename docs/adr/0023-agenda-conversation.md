# ADR-0023 - Agenda conversation and item history

- Status: accepted
- Date: 2026-11-04
- Related: ADR-0016, ADR-0019, ADR-0022, `docs/product/project-asset-management.md`

## Context

An agenda item is shared work, but the platform only recorded its final state. The
people doing the work had nowhere to say "the retest passed on staging", attach the
screenshot that proves it, or see who moved the item from planned to in progress. The
product asked for two things in one place: a message thread on every item that any
involved account can post to, with documents and images, and a history that answers
"what happened here" without reading the department audit trail.

## Decision

1. **A thread per item, not per project.** `project_agenda_messages` holds the message
   and `project_agenda_message_files` its attachments, both scoped to the item and the
   department schema. A project-wide chat would lose the link between a decision and the
   work it belongs to.
2. **Attachments live in the database.** The bytes are a `bytea` column on the file row,
   so a message and its files are written and deleted in one transaction, and a
   department schema stays a complete copy of its own data. The limits are the API's:
   3 files, 6 MB each, 12 MB per message, enforced before anything is written.
3. **The type is read from the bytes.** `agenda-file.ts` accepts PNG, JPEG, GIF, WebP,
   PDF, DOCX/XLSX/PPTX and plain text, and refuses SVG, HTML, XML, legacy binary Office
   and anything unrecognised. A stored file is served with `X-Content-Type-Options:
   nosniff` and `Content-Security-Policy: default-src 'none'; sandbox`; images are
   `inline`, everything else is an `attachment`.
4. **Posting needs the same permission as reading.** `projects:view` may read the thread
   and post to it; only the author or a platform administrator may delete a message. A
   comment stream that only managers can write is not a conversation. Editing or deleting
   the item itself still needs `projects:manage`.
5. **History stores the change, not a sentence.** `project_agenda_events` records the
   actor, a closed `kind` (`created`, `status`, `priority`, `assignment`, `assets`,
   `updated`, `message`) and a JSON `changes` payload whose names are captured at the
   time. The client prints it in the reader's language, so the same row reads correctly
   in Arabic and English and an old entry cannot be reworded by a later edit.
6. **The detail view is part of the tab.** Opening an item hides the list inside the same
   page and shows the facts, the conversation and the history, with a back control that
   returns focus to the row. No route change, no overlay.
7. **Attachments are fetched with the session.** Images render from an object URL created
   after an authorised `fetch`, and documents download the same way, because an `<img>`
   tag cannot carry the bearer token.

## Consequences

- The three tables are tenant tables: created in `public`, cloned into every `ws_<id>`,
  listed in `TENANT_TABLES`/`CHILD_TENANT_TABLES`, and mounted in `ProjectsModule`'s
  `forFeature` so the control DataSource can serve them while a department context is
  unresolved.
- Storing bytes in PostgreSQL trades storage for transactional safety. If departments
  start sharing large documents, move the bytes to object storage behind the same file
  row and keep the row as the authorisation record; do not build a second message table.
- A thread payload is bounded (200 messages, 200 events) and states the bound. Pagination
  is the next step if a thread outgrows that, not a silent truncation.
- Deleting an item removes its links, messages and history in one transaction, so no
  orphan attachment survives the work it belonged to.
- Every post is audited as `project.agenda.message` in the department trail in addition
  to the item history, so a compliance review can see the two independently.
