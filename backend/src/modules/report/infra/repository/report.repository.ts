import { Period } from '@modules/base/core/domain/util';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { UNREACHED_CALL_OUTCOMES } from '../../domain/constant';
import {
  CallFilter,
  CallsByOutcome,
  CallsByUser,
  CallTotals,
  DealFigures,
  OwnerFilter,
  ReportRepositoryPort,
  SalesFigures,
} from '../../domain/interface';

type Row = Record<string, string | null>;

/** Owner filter on the fourth parameter; a null array keeps every owner. */
const OWNER_CLAUSE =
  'AND ($4::uuid[] IS NULL OR owner_user_id = ANY($4::uuid[]))';

const toNumber = (value: string | null | undefined): number =>
  Number(value ?? 0);

/** Totals the calls report needs; the fourth parameter is the unreached outcomes. */
const CALL_COLUMNS = `
  COUNT(*) AS total,
  COUNT(*) FILTER (WHERE direction = 'inbound') AS inbound,
  COUNT(*) FILTER (WHERE direction = 'outbound') AS outbound,
  COUNT(*) FILTER (WHERE outcome = ANY($4::text[])) AS unreached,
  COALESCE(SUM(duration_minutes), 0) AS minutes`;

const toCallTotals = (row: Row): CallTotals => ({
  total: toNumber(row.total),
  inbound: toNumber(row.inbound),
  outbound: toNumber(row.outbound),
  unreached: toNumber(row.unreached),
  totalMinutes: toNumber(row.minutes),
});

/**
 * Read-only SQL over contact, invoice, payment, sales_order, deal and
 * activity. Each statement filters by the request tenant (first parameter).
 */
@Injectable()
export class ReportRepository implements ReportRepositoryPort {
  constructor(
    @InjectDataSource() private readonly data: DataSource,
    private readonly context: RequestContextService
  ) {}

  async salesFigures(
    period: Period,
    owners: OwnerFilter
  ): Promise<SalesFigures> {
    const params = [this.context.getTenantId(), period.from, period.to, owners];
    const [contacts, orders, invoices, payments] = await Promise.all([
      this.one(
        `SELECT COUNT(*) AS created,
                COUNT(*) FILTER (WHERE lifecycle_stage IN ('prospect', 'customer')) AS qualified
         FROM contact
         WHERE tenant_id = $1 AND deleted_at IS NULL AND merged_into_id IS NULL
           AND created_at >= $2 AND created_at < $3 ${OWNER_CLAUSE}`,
        params
      ),
      this.one(
        `SELECT COUNT(*) AS count, COALESCE(SUM(total), 0) AS amount
         FROM sales_order
         WHERE tenant_id = $1 AND deleted_at IS NULL AND status <> 'cancelled'
           AND confirmed_at >= $2 AND confirmed_at < $3 ${OWNER_CLAUSE}`,
        params
      ),
      this.one(
        `SELECT COUNT(*) AS count, COALESCE(SUM(total), 0) AS amount
         FROM invoice
         WHERE tenant_id = $1 AND deleted_at IS NULL AND kind = 'invoice'
           AND status <> 'cancelled' AND issued_at >= $2 AND issued_at < $3 ${OWNER_CLAUSE}`,
        params
      ),
      this.one(
        `SELECT COALESCE(SUM(CASE WHEN direction = 'refund' THEN -amount ELSE amount END), 0) AS amount
         FROM payment
         WHERE tenant_id = $1 AND deleted_at IS NULL
           AND paid_at >= $2 AND paid_at < $3 ${OWNER_CLAUSE}`,
        params
      ),
    ]);
    return {
      newContacts: toNumber(contacts.created),
      qualifiedContacts: toNumber(contacts.qualified),
      ordersConfirmed: toNumber(orders.count),
      ordersAmount: toNumber(orders.amount),
      invoicesIssued: toNumber(invoices.count),
      invoicedAmount: toNumber(invoices.amount),
      collectedAmount: toNumber(payments.amount),
    };
  }

  async dealFigures(period: Period, owners: OwnerFilter): Promise<DealFigures> {
    const row = await this.one(
      `SELECT COUNT(*) FILTER (WHERE created_at >= $2 AND created_at < $3) AS opened,
              COUNT(*) FILTER (WHERE status = 'won' AND closed_at >= $2 AND closed_at < $3) AS won,
              COALESCE(SUM(value) FILTER (WHERE status = 'won' AND closed_at >= $2 AND closed_at < $3), 0) AS won_amount
       FROM deal
       WHERE tenant_id = $1 AND deleted_at IS NULL ${OWNER_CLAUSE}`,
      [this.context.getTenantId(), period.from, period.to, owners]
    );
    return {
      dealsOpened: toNumber(row.opened),
      dealsWon: toNumber(row.won),
      dealsWonAmount: toNumber(row.won_amount),
    };
  }

  async callTotals(period: Period, filter: CallFilter): Promise<CallTotals> {
    const [row] = await this.calls(CALL_COLUMNS, '', period, filter);
    return toCallTotals(row ?? {});
  }

  async callsByUser(
    period: Period,
    filter: CallFilter
  ): Promise<CallsByUser[]> {
    const rows = await this.calls(
      `owner_user_id AS user_id, ${CALL_COLUMNS}`,
      'GROUP BY owner_user_id ORDER BY total DESC',
      period,
      filter
    );
    return rows.map(row => ({
      userId: row.user_id ?? '',
      ...toCallTotals(row),
    }));
  }

  async callsByOutcome(
    period: Period,
    filter: CallFilter
  ): Promise<CallsByOutcome[]> {
    const rows = await this.calls(
      'outcome, COUNT(*) AS count',
      'GROUP BY outcome ORDER BY count DESC',
      period,
      filter
    );
    return rows.map(row => ({
      outcome: row.outcome,
      count: toNumber(row.count),
    }));
  }

  /** Call activities of the period; the outcome list is always bound so its type is known. */
  private calls(
    columns: string,
    tail: string,
    period: Period,
    filter: CallFilter
  ): Promise<Row[]> {
    const params: unknown[] = [
      this.context.getTenantId(),
      period.from,
      period.to,
      UNREACHED_CALL_OUTCOMES,
      filter.owners,
    ];
    let ownerClause =
      'AND ($5::uuid[] IS NULL OR owner_user_id = ANY($5::uuid[]))';
    if (filter.ownerUserId) {
      params.push(filter.ownerUserId);
      ownerClause += ` AND owner_user_id = $${params.length}`;
    }
    return this.data.query(
      `SELECT ${columns}
       FROM activity
       WHERE tenant_id = $1 AND deleted_at IS NULL AND type = 'call'
         AND occurred_at >= $2 AND occurred_at < $3
         AND cardinality($4::text[]) >= 0 ${ownerClause}
       ${tail}`,
      params
    );
  }

  private async one(sql: string, params: unknown[]): Promise<Row> {
    const rows: Row[] = await this.data.query(sql, params);
    return rows[0] ?? {};
  }
}
