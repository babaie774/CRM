import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import {
  DealFacts,
  GrowthQueryRepositoryPort,
  PaidInvoiceFacts,
  PaymentFacts,
} from '../../domain/interface';

type Row = Record<string, string | null>;

/** Read-only SQL over deal and payment rows; $1 is always the request tenant. */
@Injectable()
export class GrowthQueryRepository implements GrowthQueryRepositoryPort {
  constructor(
    @InjectDataSource() private readonly data: DataSource,
    private readonly context: RequestContextService
  ) {}

  async findDeal(dealId: string): Promise<DealFacts | null> {
    const [row]: Row[] = await this.data.query(
      `SELECT id, title, COALESCE(value, 0) AS value, status, owner_user_id
       FROM deal WHERE tenant_id = $1 AND id = $2 AND deleted_at IS NULL`,
      [this.context.getTenantId(), dealId]
    );
    if (!row) return null;
    return {
      id: String(row.id),
      title: String(row.title),
      value: Number(row.value),
      status: String(row.status),
      ownerUserId: String(row.owner_user_id),
    };
  }

  async findPayment(paymentId: string): Promise<PaymentFacts | null> {
    const [row]: Row[] = await this.data.query(
      `SELECT id, contact_id, amount, direction
       FROM payment WHERE tenant_id = $1 AND id = $2 AND deleted_at IS NULL`,
      [this.context.getTenantId(), paymentId]
    );
    if (!row) return null;
    return {
      id: String(row.id),
      contactId: String(row.contact_id),
      amount: Number(row.amount),
      direction: String(row.direction),
    };
  }

  async findPaidInvoicesOf(paymentId: string): Promise<PaidInvoiceFacts[]> {
    const rows: {
      id: string;
      contact_id: string;
      owner_user_id: string;
      product_ids: string[] | null;
    }[] = await this.data.query(
      `SELECT i.id, i.contact_id, i.owner_user_id,
                ARRAY_REMOVE(ARRAY_AGG(DISTINCT it.product_id), NULL) AS product_ids
         FROM payment_allocation a
         JOIN invoice i ON i.id = a.invoice_id AND i.tenant_id = a.tenant_id
         LEFT JOIN invoice_item it ON it.invoice_id = i.id AND it.deleted_at IS NULL
         WHERE a.tenant_id = $1 AND a.payment_id = $2 AND a.deleted_at IS NULL
           AND i.status = 'paid'
           AND i.deleted_at IS NULL
         GROUP BY i.id`,
      [this.context.getTenantId(), paymentId]
    );
    return rows.map(row => ({
      invoiceId: row.id,
      contactId: row.contact_id,
      ownerUserId: row.owner_user_id,
      productIds: row.product_ids ?? [],
    }));
  }
}
