-- ADR-0030. The live application also creates this table on boot
-- (AuditEventService.ensureSchema) and copies audit_log / audit_trace.
-- Run this only when applying the schema without starting the app.

-- See src/modules/audit/audit-event.service.ts for the canonical DDL.
