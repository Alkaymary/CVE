# ADR-0025 - Project owners are alerted when new findings land on their assets

- Status: accepted
- Date: 2026-11-04
- Related: ADR-0016, ADR-0019, ADR-0020, `docs/product/project-asset-management.md`

## Context

The matcher already reconciles findings when the corpus changes, but nobody was
told. A CVE that arrives in the nightly sync and matches an asset in a project
stayed invisible until someone opened the Findings tab. The product asked for an
event: whenever a vulnerability lands and affects an asset in any project, the
project owner should be told.

Two constraints shape the answer. A corpus sync can insert hundreds of findings,
so a per-finding notification is a mail storm; and the department email server is
optional, so an alert must not disappear when SMTP is not configured.

## Decision

1. **The match result carries the new ids.** `MatchResult.addedIds` lists the
   findings the run inserted; the matcher already knew them for its activity
   record, so nothing new is queried to discover them.
2. **Batch per department.** `ProjectFindingAlertsService` queues the ids and
   flushes 15 seconds after the last one, so one sync run produces one digest per
   project, not one message per finding. A pending digest is flushed on shutdown.
3. **One alert row per project per digest.** `project_alerts` (tenant table) keeps
   the project, the accountable account, the counts, the announced items (capped
   at 25 with the real total), and the email outcome. The row is written even when
   the email cannot leave, and `email_status`/`email_detail` say why: `sent`,
   `skipped` (no owner email, or SMTP not configured), `failed`.
4. **Who is told.** The email goes to the project's owners as recorded in
   `project_owners` → `people.email`, deduplicated; the product models an owner as
   a contact and the accountable account has no email column. The in-app feed
   addresses the alert to `project.owner_user_id`, and a department manager or
   platform administrator sees every alert of the department because they answer
   for those projects.
5. **Reads follow the data plane.** The service resolves findings, assets, owners
   and people on the control tables first and the department schema second, so the
   alert describes the exact rows the match wrote, whichever plane they are on.
6. **The bell is the channel.** `GET /projects/alerts` returns the viewer's alerts;
   the existing notification bell merges them with the sync history and links each
   one to `#projects/:id/findings`.

## Consequences

- A sync that changes nothing sends nothing: only inserted findings queue an
  alert, so a re-match that merely prunes is silent.
- The alert is a digest, so a finding added seconds after a flush produces a
  second, smaller alert. That is the deliberate trade for not delaying the first.
- SMTP is the operator's job. On a platform without it the alert is still
  recorded and visible in the bell, and the row states that the mail was skipped
  for want of configuration rather than pretending it was delivered.
- Email is English because the existing delivery templates are; a localized
  owner email is a follow-up, not a hidden assumption.
- The table is a record of the event, not of the finding: deleting a finding does
  not rewrite its alert, which is what keeps the notification history honest.
