import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { CampaignTouch } from '../../domain/entity';
import { AttributionReaderPort, PaidRevenueRow } from '../../domain/interface';

const PAID_REVENUE_SQL = `
  SELECT i.contact_id, SUM(a.amount)::bigint AS amount
    FROM payment_allocation a
    JOIN payment p ON p.id = a.payment_id AND p.tenant_id = a.tenant_id
     AND p.deleted_at IS NULL
    JOIN invoice i ON i.id = a.invoice_id AND i.tenant_id = a.tenant_id
     AND i.deleted_at IS NULL
   WHERE a.tenant_id = $1 AND a.deleted_at IS NULL
     AND p.paid_at >= $2 AND p.paid_at < $3
   GROUP BY i.contact_id`;

const TOUCHES_SQL = `
  SELECT id, contact_id, lead_id, kind, campaign_id, referrer_contact_id,
         source, touched_at, note
    FROM campaign_touch
   WHERE tenant_id = $1 AND deleted_at IS NULL
     AND contact_id = ANY($2::uuid[]) AND touched_at < $3
   ORDER BY touched_at ASC`;

interface TouchRow {
  id: string;
  contact_id: string;
  lead_id: string | null;
  kind: CampaignTouch['kind'];
  campaign_id: string | null;
  referrer_contact_id: string | null;
  source: string | null;
  touched_at: Date;
  note: string | null;
}

/** Payments of the tenant, read for the attribution report only. */
@Injectable()
export class AttributionReader implements AttributionReaderPort {
  constructor(
    @InjectDataSource() private readonly data: DataSource,
    private readonly context: RequestContextService
  ) {}

  async paidRevenue(from: Date, to: Date): Promise<PaidRevenueRow[]> {
    const rows: { contact_id: string; amount: string }[] =
      await this.data.query(PAID_REVENUE_SQL, [
        this.context.getTenantId(),
        from,
        to,
      ]);
    return rows.map(row => ({
      contactId: row.contact_id,
      amount: Number(row.amount),
    }));
  }

  async touchesBefore(
    contactIds: string[],
    before: Date
  ): Promise<CampaignTouch[]> {
    if (contactIds.length === 0) return [];
    const rows: TouchRow[] = await this.data.query(TOUCHES_SQL, [
      this.context.getTenantId(),
      contactIds,
      before,
    ]);
    return rows.map(row =>
      Object.assign(new CampaignTouch(), {
        id: row.id,
        contactId: row.contact_id,
        leadId: row.lead_id,
        kind: row.kind,
        campaignId: row.campaign_id,
        referrerContactId: row.referrer_contact_id,
        source: row.source,
        touchedAt: new Date(row.touched_at),
        note: row.note,
      })
    );
  }
}
