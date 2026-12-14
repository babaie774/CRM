import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ImportJob, ImportPendingRow } from '../../domain/entity';
import { ImportRowsRepositoryPort } from '../../domain/interface';

@Injectable()
export class ImportRowsRepository implements ImportRowsRepositoryPort {
  private readonly scoped: TenantScopedRepository<ImportJob>;

  constructor(
    @InjectRepository(ImportJob) repository: Repository<ImportJob>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(repository, context);
  }

  async append(jobId: string, rows: ImportPendingRow[]): Promise<void> {
    await this.scoped.orm.query(
      `UPDATE import_job SET pending = pending || $1::jsonb
        WHERE id = $2 AND tenant_id = $3`,
      [JSON.stringify(rows), jobId, this.scoped.tenantId()]
    );
  }

  async peek(jobId: string, count: number): Promise<ImportPendingRow[]> {
    const rows: { row: ImportPendingRow }[] = await this.scoped.orm.query(
      `SELECT item.value AS row
         FROM import_job job,
              jsonb_array_elements(job.pending) WITH ORDINALITY AS item(value, position)
        WHERE job.id = $1 AND job.tenant_id = $2 AND item.position <= $3
        ORDER BY item.position`,
      [jobId, this.scoped.tenantId(), count]
    );
    return rows.map(item => item.row);
  }

  async drop(jobId: string, count: number): Promise<void> {
    await this.scoped.orm.query(
      `UPDATE import_job job
          SET pending = COALESCE((
            SELECT jsonb_agg(item.value ORDER BY item.position)
              FROM jsonb_array_elements(job.pending) WITH ORDINALITY AS item(value, position)
             WHERE item.position > $3), '[]'::jsonb)
        WHERE job.id = $1 AND job.tenant_id = $2`,
      [jobId, this.scoped.tenantId(), count]
    );
  }

  async clear(jobId: string): Promise<void> {
    await this.scoped.orm.update(
      { id: jobId, tenantId: this.scoped.tenantId() },
      { pending: [] }
    );
  }
}
