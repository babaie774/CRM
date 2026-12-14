import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { TenantScopedRepository } from '@modules/base/repository/infra/repository';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';

import { TICKET_ACTIVE_STATUSES } from '../../domain/constant';
import { Ticket } from '../../domain/entity';
import { TicketStatus, TicketView } from '../../domain/enum';
import {
  TicketListFilter,
  TicketRepositoryPort,
  TicketSummary,
} from '../../domain/interface';

const ALIAS = 'ticket';
const DAYS_IN_MONTH = 30;
const MS_IN_DAY = 86_400_000;
const BREACHED_SQL = `(${ALIAS}.resolveDueAt < :now OR (${ALIAS}.firstRespondedAt IS NULL AND ${ALIAS}.firstResponseDueAt < :now))`;

@Injectable()
export class TicketRepository implements TicketRepositoryPort {
  private readonly scoped: TenantScopedRepository<Ticket>;

  constructor(
    @InjectRepository(Ticket) private readonly orm: Repository<Ticket>,
    private readonly context: RequestContextService
  ) {
    this.scoped = new TenantScopedRepository(orm, context);
  }

  async findPage(
    filter: TicketListFilter,
    page: PageRequest
  ): Promise<Page<Ticket>> {
    const query = this.visibleQuery();
    this.applyView(query, filter);
    const exact: [keyof TicketListFilter, string][] = [
      ['categoryId', 'categoryId'],
      ['contactId', 'contactId'],
      ['assigneeUserId', 'assigneeUserId'],
      ['priority', 'priority'],
    ];
    for (const [key, column] of exact) {
      if (filter[key])
        query.andWhere(`${ALIAS}.${column} = :${key}`, { [key]: filter[key] });
    }
    if (filter.search) {
      const asNumber = Number(filter.search);
      query.andWhere(
        Number.isInteger(asNumber)
          ? `(${ALIAS}.subject ILIKE :search OR ${ALIAS}.number = :asNumber)`
          : `${ALIAS}.subject ILIKE :search`,
        { search: `%${filter.search}%`, asNumber }
      );
    }
    const [items, total] = await query
      .orderBy(`${ALIAS}.resolveDueAt`, 'ASC')
      .addOrderBy(`${ALIAS}.number`, 'DESC')
      .skip((page.page - 1) * page.limit)
      .take(page.limit)
      .getManyAndCount();
    return { items, total, page: page.page, limit: page.limit };
  }

  async summarize(now: Date): Promise<TicketSummary> {
    const monthAgo = new Date(now.getTime() - DAYS_IN_MONTH * MS_IN_DAY);
    const active = `${ALIAS}.status IN (:...active)`;
    const resolvedRecently = `${ALIAS}.resolvedAt >= :monthAgo`;
    const row = await this.visibleQuery()
      .select(`COUNT(*) FILTER (WHERE ${active})`, 'activeCount')
      .addSelect(
        `COUNT(*) FILTER (WHERE ${active} AND ${ALIAS}.assigneeUserId IS NULL)`,
        'unassignedCount'
      )
      .addSelect(
        `COUNT(*) FILTER (WHERE ${active} AND ${BREACHED_SQL})`,
        'breachedCount'
      )
      .addSelect(
        `COUNT(*) FILTER (WHERE ${resolvedRecently})`,
        'resolvedLastMonthCount'
      )
      .addSelect(
        `COUNT(*) FILTER (WHERE ${resolvedRecently} AND ${ALIAS}.resolvedAt <= ${ALIAS}.resolveDueAt)`,
        'resolvedOnTimeLastMonthCount'
      )
      .addSelect(
        `COUNT(${ALIAS}.satisfactionScore) FILTER (WHERE ${resolvedRecently})`,
        'ratedLastMonthCount'
      )
      .addSelect(
        `COALESCE(SUM(${ALIAS}.satisfactionScore) FILTER (WHERE ${resolvedRecently}), 0)`,
        'scoreSumLastMonth'
      )
      .setParameters({ active: TICKET_ACTIVE_STATUSES, now, monthAgo })
      .getRawOne<Record<keyof TicketSummary, string>>();
    return {
      activeCount: Number(row?.activeCount ?? 0),
      unassignedCount: Number(row?.unassignedCount ?? 0),
      breachedCount: Number(row?.breachedCount ?? 0),
      resolvedLastMonthCount: Number(row?.resolvedLastMonthCount ?? 0),
      resolvedOnTimeLastMonthCount: Number(
        row?.resolvedOnTimeLastMonthCount ?? 0
      ),
      ratedLastMonthCount: Number(row?.ratedLastMonthCount ?? 0),
      scoreSumLastMonth: Number(row?.scoreSumLastMonth ?? 0),
    };
  }

  findById(id: string): Promise<Ticket | null> {
    return this.visibleQuery().andWhere(`${ALIAS}.id = :id`, { id }).getOne();
  }

  /** A per-tenant advisory lock keeps two tickets from getting one number. */
  createNumbered(values: Partial<Ticket>): Promise<Ticket> {
    const tenantId = this.scoped.tenantId();
    return this.orm.manager.transaction(async manager => {
      await manager.query(
        `SELECT pg_advisory_xact_lock(hashtext('ticket:' || $1))`,
        [tenantId]
      );
      const row = await manager
        .createQueryBuilder(Ticket, ALIAS)
        .withDeleted()
        .select(`COALESCE(MAX(${ALIAS}.number), 0)`, 'last')
        .where(`${ALIAS}.tenantId = :tenantId`, { tenantId })
        .getRawOne<{ last: string }>();
      const entity = manager.create(Ticket, {
        ...values,
        tenantId,
        number: Number(row?.last ?? 0) + 1,
      });
      return manager.save(entity);
    });
  }

  save(ticket: Ticket): Promise<Ticket> {
    return this.scoped.save(ticket);
  }

  softDelete(id: string): Promise<void> {
    return this.scoped.softDelete(id);
  }

  moveContact(fromId: string, toId: string): Promise<void> {
    return this.scoped.moveContact(fromId, toId);
  }

  /** An AGENT sees its own tickets and the unassigned queue it can pick from. */
  private visibleQuery(): SelectQueryBuilder<Ticket> {
    const query = this.scoped.scopedQuery(ALIAS);
    const actor = this.context.getActor();
    if (!TENANT_WIDE_ROLES.includes(actor.role)) {
      query.andWhere(
        `(${ALIAS}.assigneeUserId = :actorId OR ${ALIAS}.assigneeUserId IS NULL)`,
        { actorId: actor.userId }
      );
    }
    return query;
  }

  private applyView(
    query: SelectQueryBuilder<Ticket>,
    filter: TicketListFilter
  ): void {
    const active = { active: TICKET_ACTIVE_STATUSES };
    switch (filter.view) {
      case TicketView.ACTIVE:
        query.andWhere(`${ALIAS}.status IN (:...active)`, active);
        break;
      case TicketView.MINE:
        query
          .andWhere(`${ALIAS}.status IN (:...active)`, active)
          .andWhere(`${ALIAS}.assigneeUserId = :mine`, {
            mine: filter.actorUserId,
          });
        break;
      case TicketView.UNASSIGNED:
        query
          .andWhere(`${ALIAS}.status IN (:...active)`, active)
          .andWhere(`${ALIAS}.assigneeUserId IS NULL`);
        break;
      case TicketView.BREACHED:
        query
          .andWhere(`${ALIAS}.status IN (:...active)`, active)
          .andWhere(BREACHED_SQL, { now: filter.now });
        break;
      case TicketView.RESOLVED:
        query.andWhere(`${ALIAS}.status IN (:...done)`, {
          done: [TicketStatus.RESOLVED, TicketStatus.CLOSED],
        });
        break;
      default:
        break;
    }
  }
}
