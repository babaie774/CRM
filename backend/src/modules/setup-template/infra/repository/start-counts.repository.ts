import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { StartCounts, StartCountsRepositoryPort } from '../../domain/interface';

interface CountsRow {
  users: string;
  contacts: string;
  sms: string;
  sales: string;
}

/** Read-only counts across modules for the getting-started checklist (15.15). */
@Injectable()
export class StartCountsRepository implements StartCountsRepositoryPort {
  constructor(
    private readonly dataSource: DataSource,
    private readonly context: RequestContextService
  ) {}

  async counts(sampleContactIds: string[]): Promise<StartCounts> {
    const [row]: CountsRow[] = await this.dataSource.query(
      `SELECT
         (SELECT count(*) FROM app_user u
           WHERE u.tenant_id = $1 AND u.deleted_at IS NULL AND u.is_active) AS users,
         (SELECT count(*) FROM contact c
           WHERE c.tenant_id = $1 AND c.deleted_at IS NULL
             AND NOT (c.id = ANY($2::uuid[]))) AS contacts,
         (SELECT count(*) FROM message_log m
           WHERE m.tenant_id = $1 AND m.channel = 'sms') AS sms,
         (SELECT count(*) FROM invoice i
           WHERE i.tenant_id = $1 AND i.deleted_at IS NULL) +
         (SELECT count(*) FROM appointment a
           WHERE a.tenant_id = $1 AND a.deleted_at IS NULL) +
         (SELECT count(*) FROM clinic_visit v
           WHERE v.tenant_id = $1 AND v.deleted_at IS NULL) AS sales`,
      [this.context.getTenantId(), sampleContactIds]
    );
    return {
      users: Number(row.users),
      contacts: Number(row.contacts),
      sms: Number(row.sms),
      sales: Number(row.sales),
    };
  }
}
