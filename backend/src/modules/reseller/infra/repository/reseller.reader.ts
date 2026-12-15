import { Page, PageRequest } from '@modules/base/repository/domain/interface';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import {
  CustomerInvoice,
  CustomerPaid,
  ResellerReaderPort,
} from '../../domain/interface';

const PAID_SQL = `
  SELECT i.contact_id, SUM(a.amount)::bigint AS amount
    FROM payment_allocation a
    JOIN payment p ON p.id = a.payment_id AND p.tenant_id = a.tenant_id
     AND p.deleted_at IS NULL
    JOIN invoice i ON i.id = a.invoice_id AND i.tenant_id = a.tenant_id
     AND i.deleted_at IS NULL
   WHERE a.tenant_id = $1 AND a.deleted_at IS NULL
     AND i.contact_id = ANY($2::uuid[])
     AND ($3::timestamptz IS NULL OR p.paid_at >= $3)
     AND ($4::timestamptz IS NULL OR p.paid_at < $4)
   GROUP BY i.contact_id`;

const INVOICES_SQL = `
  SELECT id, number, contact_id, issue_date::text AS issue_date, status,
         total, paid_total
    FROM invoice
   WHERE tenant_id = $1 AND deleted_at IS NULL AND kind = 'invoice'
     AND status <> 'draft' AND contact_id = ANY($2::uuid[])
   ORDER BY issue_date DESC, number DESC
   LIMIT $3 OFFSET $4`;

const INVOICES_COUNT_SQL = `
  SELECT COUNT(*)::int AS total
    FROM invoice
   WHERE tenant_id = $1 AND deleted_at IS NULL AND kind = 'invoice'
     AND status <> 'draft' AND contact_id = ANY($2::uuid[])`;

interface InvoiceRow {
  id: string;
  number: number;
  contact_id: string;
  issue_date: string;
  status: string;
  total: string;
  paid_total: string;
}

/** Reads money facts of the tenant's invoices; always scoped by tenant. */
@Injectable()
export class ResellerReader implements ResellerReaderPort {
  constructor(
    @InjectDataSource() private readonly data: DataSource,
    private readonly context: RequestContextService
  ) {}

  async paidBy(
    contactIds: string[],
    range?: { from: Date; to: Date }
  ): Promise<CustomerPaid[]> {
    if (contactIds.length === 0) return [];
    const rows: { contact_id: string; amount: string }[] =
      await this.data.query(PAID_SQL, [
        this.context.getTenantId(),
        contactIds,
        range?.from ?? null,
        range?.to ?? null,
      ]);
    return rows.map(row => ({
      contactId: row.contact_id,
      amount: Number(row.amount),
    }));
  }

  async invoicesOf(
    contactIds: string[],
    page: PageRequest
  ): Promise<Page<CustomerInvoice>> {
    if (contactIds.length === 0)
      return { items: [], total: 0, page: page.page, limit: page.limit };
    const tenantId = this.context.getTenantId();
    const rows: InvoiceRow[] = await this.data.query(INVOICES_SQL, [
      tenantId,
      contactIds,
      page.limit,
      (page.page - 1) * page.limit,
    ]);
    const [count]: { total: number }[] = await this.data.query(
      INVOICES_COUNT_SQL,
      [tenantId, contactIds]
    );
    return {
      items: rows.map(row => ({
        id: row.id,
        number: row.number,
        contactId: row.contact_id,
        issueDate: row.issue_date,
        status: row.status,
        total: Number(row.total),
        paidTotal: Number(row.paid_total),
      })),
      total: count?.total ?? 0,
      page: page.page,
      limit: page.limit,
    };
  }
}
