import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { RULE_FIELDS } from '../../domain/constant';
import { RuleEntityType, SegmentField } from '../../domain/enum';
import {
  MarketingQueryRepositoryPort,
  RecordSnapshot,
  SegmentCondition,
  SegmentContact,
  SnapshotValue,
} from '../../domain/interface';

type Row = Record<string, unknown>;

const TABLES: Record<RuleEntityType, string> = {
  [RuleEntityType.LEAD]: 'lead',
  [RuleEntityType.DEAL]: 'deal',
  [RuleEntityType.CONTACT]: 'contact',
};

const toSnapshotValue = (value: unknown): SnapshotValue => {
  if (value === null || value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === 'boolean' || typeof value === 'number') return value;
  return String(value);
};

const param = (index: number): string => `$${index}`;

/** One SQL filter per smart-group field; the argument is its parameter. */
const SEGMENT_FILTERS: Record<SegmentField, (p: string) => string> = {
  [SegmentField.CITY]: p => `lower(c.city) = lower(${p})`,
  [SegmentField.LIFECYCLE_STAGE]: p => `c.lifecycle_stage = ${p}`,
  [SegmentField.SOURCE]: p => `lower(c.source) = lower(${p})`,
  [SegmentField.TAG]: p => `${p} = ANY(c.tags)`,
  [SegmentField.OWNER]: p => `c.owner_user_id = ${p}::uuid`,
  [SegmentField.CREATED_WITHIN_DAYS]: p =>
    `c.created_at >= now() - ${p}::int * interval '1 day'`,
  [SegmentField.NO_PURCHASE_DAYS]: p =>
    `NOT EXISTS (SELECT 1 FROM invoice i
       WHERE i.tenant_id = c.tenant_id AND i.contact_id = c.id
         AND i.deleted_at IS NULL AND i.kind = 'invoice' AND i.status <> 'cancelled'
         AND i.issued_at >= now() - ${p}::int * interval '1 day')`,
};

const REACHABLE = `c.has_marketing_consent AND NOT c.is_do_not_contact
  AND c.primary_phone IS NOT NULL`;

/**
 * Read-only SQL over contact, lead, deal, campaign and invoice: the record
 * a workflow tests and the members of a smart group. Every statement
 * filters by the request tenant ($1).
 */
@Injectable()
export class MarketingQueryRepository implements MarketingQueryRepositoryPort {
  constructor(
    @InjectDataSource() private readonly data: DataSource,
    private readonly context: RequestContextService
  ) {}

  async findSnapshot(
    entityType: RuleEntityType,
    entityId: string
  ): Promise<RecordSnapshot | null> {
    const fields = RULE_FIELDS[entityType];
    const columns = Object.entries(fields)
      .map(([key, column]) => `"${column}" AS "${key}"`)
      .join(', ');
    const contactColumn =
      entityType === RuleEntityType.CONTACT ? 'id' : 'contact_id';
    const rows: Row[] = await this.data.query(
      `SELECT ${columns}, "${contactColumn}" AS "recordContactId"
       FROM "${TABLES[entityType]}"
       WHERE tenant_id = $1 AND id = $2 AND deleted_at IS NULL`,
      [this.context.getTenantId(), entityId]
    );
    const [row] = rows;
    if (!row) return null;
    return {
      entityType,
      entityId,
      contactId: (row.recordContactId as string | null) ?? null,
      ownerUserId: (row.ownerUserId as string | null) ?? null,
      fields: Object.fromEntries(
        Object.keys(fields).map(key => [key, toSnapshotValue(row[key])])
      ),
    };
  }

  async countSegment(conditions: SegmentCondition[]): Promise<number> {
    const { where, params } = this.segmentWhere(conditions);
    const [row]: Row[] = await this.data.query(
      `SELECT COUNT(*) AS count FROM contact c
       WHERE c.tenant_id = $1 AND ${where}`,
      params
    );
    return Number(row?.count ?? 0);
  }

  async previewSegment(
    conditions: SegmentCondition[],
    limit: number
  ): Promise<SegmentContact[]> {
    const { where, params } = this.segmentWhere(conditions);
    const rows: Row[] = await this.data.query(
      `SELECT c.id, c.name FROM contact c
       WHERE c.tenant_id = $1 AND ${where}
       ORDER BY c.created_at DESC LIMIT ${param(params.length + 1)}`,
      [...params, limit]
    );
    return rows.map(row => ({ id: String(row.id), name: String(row.name) }));
  }

  async findReachable(
    conditions: SegmentCondition[],
    limit: number
  ): Promise<string[]> {
    const { where, params } = this.segmentWhere(conditions);
    const rows: Row[] = await this.data.query(
      `SELECT c.id FROM contact c
       WHERE c.tenant_id = $1 AND ${where} AND ${REACHABLE}
       ORDER BY random() LIMIT ${param(params.length + 1)}`,
      [...params, limit]
    );
    return rows.map(row => String(row.id));
  }

  async campaignExists(campaignId: string): Promise<boolean> {
    const [row]: Row[] = await this.data.query(
      `SELECT COUNT(*) AS count FROM campaign
       WHERE tenant_id = $1 AND id = $2 AND deleted_at IS NULL`,
      [this.context.getTenantId(), campaignId]
    );
    return Number(row?.count ?? 0) > 0;
  }

  private segmentWhere(conditions: SegmentCondition[]): {
    where: string;
    params: unknown[];
  } {
    // $1 is always the tenant; every query above filters c.tenant_id = $1.
    const params: unknown[] = [this.context.getTenantId()];
    const filters = conditions.map(condition => {
      params.push(condition.value);
      return SEGMENT_FILTERS[condition.field](param(params.length));
    });
    const base = 'c.deleted_at IS NULL AND c.merged_into_id IS NULL';
    return { where: [base, ...filters].join(' AND '), params };
  }
}
