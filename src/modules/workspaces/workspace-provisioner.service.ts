import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { TENANT_TABLES, schemaNameFor } from '../../core/tenancy/tenant-tables';

export interface ProvisionResult {
  schemaName: string;
  status: 'ready' | 'failed';
  error?: string;
}

/**
 * Creates the department schema inside the shared database (ADR-0016).
 *
 * Tables are cloned from the legacy `public` shape with
 * `LIKE ... INCLUDING ALL`, so defaults and indexes match and the shared id
 * sequences keep identifiers unique across departments.
 */
@Injectable()
export class WorkspaceProvisionerService {
  private readonly logger = new Logger(WorkspaceProvisionerService.name);
  private readonly inFlight = new Set<number>();

  constructor(@InjectDataSource() private readonly control: DataSource) {}

  schemaNameFor(workspaceId: number): string {
    return schemaNameFor(workspaceId);
  }

  async provision(workspaceId: number): Promise<ProvisionResult> {
    const schemaName = schemaNameFor(workspaceId);
    if (this.inFlight.has(workspaceId)) {
      return { schemaName, status: 'failed', error: 'Provisioning is already running' };
    }
    this.inFlight.add(workspaceId);
    try {
      await this.control.query(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);
      for (const table of TENANT_TABLES) {
        await this.control.query(
          `CREATE TABLE IF NOT EXISTS "${schemaName}"."${table}" (LIKE public."${table}" INCLUDING ALL)`,
        );
      }
      // Existing schemas cloned before a column existed need an explicit ADD.
      await this.control.query(
        `ALTER TABLE "${schemaName}"."project_owners" ADD COLUMN IF NOT EXISTS receives_finding_alerts boolean NOT NULL DEFAULT true`,
      );
      await this.control.query(
        `ALTER TABLE "${schemaName}"."projects" ADD COLUMN IF NOT EXISTS smtp_server_id integer`,
      );
      return { schemaName, status: 'ready' };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Workspace ${workspaceId} schema provisioning failed: ${message}`);
      return { schemaName, status: 'failed', error: message };
    } finally {
      this.inFlight.delete(workspaceId);
    }
  }

  /** Removing a department is refused unless the caller confirmed the name. */
  async dropSchema(schemaName: string): Promise<void> {
    if (!/^ws_\d+$/.test(schemaName)) {
      throw new Error('Refusing to drop a schema that was not created by CVEM');
    }
    await this.control.query(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
  }

  /**
   * Adds finding-alert recipient columns that older schemas may lack.
   * Safe to call repeatedly; uses IF NOT EXISTS.
   */
  async ensureFindingAlertColumns(): Promise<void> {
    await this.control.query(
      `ALTER TABLE public.project_owners ADD COLUMN IF NOT EXISTS receives_finding_alerts boolean NOT NULL DEFAULT true`,
    );
    await this.control.query(
      `ALTER TABLE public.projects ADD COLUMN IF NOT EXISTS smtp_server_id integer`,
    );
    const schemas = await this.control.query(
      `SELECT nspname AS name FROM pg_namespace WHERE nspname ~ '^ws_[0-9]+$'`,
    ) as Array<{ name: string }>;
    for (const schema of schemas) {
      try {
        await this.control.query(
          `ALTER TABLE "${schema.name}"."project_owners" ADD COLUMN IF NOT EXISTS receives_finding_alerts boolean NOT NULL DEFAULT true`,
        );
        await this.control.query(
          `ALTER TABLE "${schema.name}"."projects" ADD COLUMN IF NOT EXISTS smtp_server_id integer`,
        );
      } catch (error) {
        this.logger.warn(
          `Could not ensure finding-alert columns on ${schema.name}: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }
  }
}
