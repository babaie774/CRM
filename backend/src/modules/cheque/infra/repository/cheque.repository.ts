import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Cheque } from '../../domain/entity';
import { ChequeStatus } from '../../domain/enum';
import {
  ChequeFilter,
  ChequeRepositoryPort,
  ChequeTotals,
} from '../../domain/interface';
import { OPEN_STATUSES } from '../../domain/util';

interface TotalsRow {
  direction: ChequeTotals['direction'];
  bucket: ChequeTotals['bucket'];
  count: string;
  amount: string | null;
}

@Injectable()
export class ChequeRepository implements ChequeRepositoryPort {
  private readonly scoped: TenantScopedRepository<Cheque>;

  constructor(
    @InjectRepository(Cheque) private readonly orm: Repository<Cheque>,
    context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  async findPage(
    filter: ChequeFilter,
    page: PageRequest
  ): Promise<Page<Cheque>> {
    const query = this.scoped.scopedQuery('cheque');
    if (filter.direction)
      query.andWhere('cheque.direction = :direction', {
        direction: filter.direction,
      });
    if (filter.status)
      query.andWhere('cheque.status = :status', { status: filter.status });
    if (filter.contactId)
      query.andWhere('cheque.contactId = :contactId', {
        contactId: filter.contactId,
      });
    if (filter.dueFrom)
      query.andWhere('cheque.dueDate >= :dueFrom', { dueFrom: filter.dueFrom });
    if (filter.dueTo)
      query.andWhere('cheque.dueDate <= :dueTo', { dueTo: filter.dueTo });
    if (filter.search) {
      query.andWhere(
        '(cheque.sayadNumber LIKE :prefix OR cheque.serialNumber LIKE :prefix OR cheque.partyName ILIKE :part OR cheque.bankName ILIKE :part)',
        { prefix: `${filter.search}%`, part: `%${filter.search}%` }
      );
    }
    const [items, total] = await query
      .orderBy('cheque.dueDate', 'ASC')
      .addOrderBy('cheque.createdAt', 'DESC')
      .skip((page.page - 1) * page.limit)
      .take(page.limit)
      .getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }

  async totals(today: string, soonUntil: string): Promise<ChequeTotals[]> {
    const rows: TotalsRow[] = await this.orm.query(
      `SELECT direction, bucket, COUNT(*) AS count, SUM(amount) AS amount FROM (
         SELECT direction, amount, 'open' AS bucket FROM cheque
           WHERE tenant_id = $1 AND deleted_at IS NULL AND status = ANY($2)
         UNION ALL
         SELECT direction, amount, 'overdue' FROM cheque
           WHERE tenant_id = $1 AND deleted_at IS NULL AND status = ANY($2) AND due_date < $3
         UNION ALL
         SELECT direction, amount, 'due_soon' FROM cheque
           WHERE tenant_id = $1 AND deleted_at IS NULL AND status = ANY($2)
             AND due_date >= $3 AND due_date <= $4
         UNION ALL
         SELECT direction, amount, 'bounced' FROM cheque
           WHERE tenant_id = $1 AND deleted_at IS NULL AND status = $5
       ) AS buckets GROUP BY direction, bucket`,
      [
        this.scoped.tenantId(),
        OPEN_STATUSES,
        today,
        soonUntil,
        ChequeStatus.BOUNCED,
      ]
    );
    return rows.map(row => ({
      direction: row.direction,
      bucket: row.bucket,
      count: Number(row.count),
      amount: Number(row.amount ?? 0),
    }));
  }
}
