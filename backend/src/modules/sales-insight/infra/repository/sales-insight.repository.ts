import { Period } from '@modules/base/core/domain/util';
import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import {
  FORECAST_BUCKET_DAYS,
  INSIGHT_MAX_ROWS,
  INSIGHT_TOP_REASONS,
  ON_TIME_RESPONSE_HOURS,
  SECONDS_IN_DAY,
} from '../../domain/constant';
import {
  CampaignRow,
  CountRow,
  DealFunnel,
  DurationFigures,
  ExpertDealRow,
  ExpertLeadRow,
  ForecastRow,
  LeadFunnel,
  SalesInsightRepositoryPort,
  SourceRow,
  StageRow,
  TargetActuals,
} from '../../domain/interface';

type Row = Record<string, string | null>;

const num = (value: string | null | undefined): number => Number(value ?? 0);
const numOrNull = (value: string | null | undefined): number | null =>
  value === null || value === undefined ? null : Number(value);

/** Valid, converted and lost leads as SQL columns (table alias l). */
const LEAD_COLUMNS = `
  COUNT(*) AS leads,
  COUNT(*) FILTER (WHERE l.quality = 'valid' OR l.status = 'converted') AS valid,
  COUNT(*) FILTER (WHERE l.status = 'converted') AS converted`;

const leadGroup = (row: Row) => ({
  leads: num(row.leads),
  valid: num(row.valid),
  converted: num(row.converted),
});

/** Days between two columns: count, average and median. */
const durationColumns = (start: string, end: string) => `
  COUNT(*) AS count,
  AVG(EXTRACT(EPOCH FROM ${end} - ${start})) / ${SECONDS_IN_DAY} AS avg_days,
  PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY EXTRACT(EPOCH FROM ${end} - ${start})) / ${SECONDS_IN_DAY} AS median_days`;

const toDuration = (row: Row): DurationFigures => ({
  count: num(row.count),
  avgDays: numOrNull(row.avg_days),
  medianDays: numOrNull(row.median_days),
});

/**
 * Marketing reports (13.02–13.13). Every statement filters by the request
 * tenant ($1) and skips soft-deleted rows; nothing here writes.
 */
@Injectable()
export class SalesInsightRepository implements SalesInsightRepositoryPort {
  constructor(
    @InjectDataSource() private readonly data: DataSource,
    private readonly context: RequestContextService
  ) {}

  async leadFunnel(period: Period): Promise<LeadFunnel> {
    const row = await this.one(
      `SELECT ${LEAD_COLUMNS},
              COUNT(*) FILTER (WHERE l.first_response_at IS NOT NULL) AS responded,
              COUNT(*) FILTER (WHERE l.status = 'lost') AS lost,
              COUNT(*) FILTER (WHERE l.status = 'invalid' OR l.quality IN ('invalid', 'unrelated')) AS invalid
       FROM lead l
       WHERE l.tenant_id = $1 AND l.deleted_at IS NULL
         AND l.created_at >= $2 AND l.created_at < $3`,
      this.periodParams(period)
    );
    return {
      ...leadGroup(row),
      responded: num(row.responded),
      lost: num(row.lost),
      invalid: num(row.invalid),
    };
  }

  async dealFunnel(period: Period): Promise<DealFunnel> {
    const row = await this.one(
      `SELECT COUNT(*) AS opened,
              COUNT(*) FILTER (WHERE status = 'won') AS won,
              COUNT(*) FILTER (WHERE status = 'lost') AS lost,
              COALESCE(SUM(value) FILTER (WHERE status = 'won'), 0) AS won_amount
       FROM deal
       WHERE tenant_id = $1 AND deleted_at IS NULL
         AND created_at >= $2 AND created_at < $3`,
      this.periodParams(period)
    );
    return {
      opened: num(row.opened),
      won: num(row.won),
      lost: num(row.lost),
      wonAmount: num(row.won_amount),
    };
  }

  async sources(period: Period): Promise<SourceRow[]> {
    const rows = await this.many(
      `SELECT COALESCE(NULLIF(l.source, ''), l.channel) AS source, ${LEAD_COLUMNS}
       FROM lead l
       WHERE l.tenant_id = $1 AND l.deleted_at IS NULL
         AND l.created_at >= $2 AND l.created_at < $3
       GROUP BY 1 ORDER BY leads DESC LIMIT ${INSIGHT_MAX_ROWS}`,
      this.periodParams(period)
    );
    return rows.map(row => ({ source: row.source ?? '', ...leadGroup(row) }));
  }

  async campaigns(period: Period): Promise<CampaignRow[]> {
    const rows = await this.many(
      `SELECT c.id, c.name, ${LEAD_COLUMNS.replace('COUNT(*) AS leads', 'COUNT(l.id) AS leads')},
              (SELECT COALESCE(SUM(cc.amount), 0) FROM campaign_cost cc
               WHERE cc.campaign_id = c.id AND cc.tenant_id = $1 AND cc.deleted_at IS NULL
                 AND cc.spent_on >= $2::date AND cc.spent_on < $3::date) AS spent
       FROM campaign c
       LEFT JOIN lead l ON l.campaign_id = c.id AND l.tenant_id = $1
         AND l.deleted_at IS NULL AND l.created_at >= $2 AND l.created_at < $3
       WHERE c.tenant_id = $1 AND c.deleted_at IS NULL
       GROUP BY c.id, c.name
       ORDER BY leads DESC, c.name LIMIT ${INSIGHT_MAX_ROWS}`,
      this.periodParams(period)
    );
    return rows
      .map(row => ({
        campaignId: row.id ?? '',
        name: row.name ?? '',
        spent: num(row.spent),
        ...leadGroup(row),
      }))
      .filter(row => row.leads > 0 || row.spent > 0);
  }

  async expertLeads(period: Period): Promise<ExpertLeadRow[]> {
    const rows = await this.many(
      `SELECT l.owner_user_id AS user_id, ${LEAD_COLUMNS},
              COUNT(*) FILTER (WHERE l.first_response_at IS NOT NULL) AS responded,
              COUNT(*) FILTER (WHERE l.first_response_at <= l.assigned_at + interval '${ON_TIME_RESPONSE_HOURS} hours') AS on_time,
              COUNT(*) FILTER (WHERE l.status = 'lost') AS lost,
              PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY EXTRACT(EPOCH FROM l.first_response_at - l.assigned_at))
                FILTER (WHERE l.first_response_at >= l.assigned_at) AS median_seconds
       FROM lead l
       WHERE l.tenant_id = $1 AND l.deleted_at IS NULL AND l.owner_user_id IS NOT NULL
         AND l.assigned_at >= $2 AND l.assigned_at < $3
       GROUP BY l.owner_user_id ORDER BY leads DESC`,
      this.periodParams(period)
    );
    return rows.map(row => ({
      userId: row.user_id ?? '',
      ...leadGroup(row),
      responded: num(row.responded),
      onTime: num(row.on_time),
      lost: num(row.lost),
      medianResponseSeconds: numOrNull(row.median_seconds),
    }));
  }

  async expertDeals(period: Period): Promise<ExpertDealRow[]> {
    const rows = await this.many(
      `SELECT u.user_id,
              COALESCE(d.won, 0) AS won, COALESCE(d.won_amount, 0) AS won_amount,
              COALESCE(d.open, 0) AS open, COALESCE(a.calls, 0) AS calls
       FROM (
         SELECT owner_user_id AS user_id FROM deal WHERE tenant_id = $1 AND deleted_at IS NULL
         UNION
         SELECT owner_user_id FROM activity
         WHERE tenant_id = $1 AND deleted_at IS NULL AND type = 'call'
           AND occurred_at >= $2 AND occurred_at < $3
       ) u
       LEFT JOIN (
         SELECT owner_user_id,
                COUNT(*) FILTER (WHERE status = 'won' AND closed_at >= $2 AND closed_at < $3) AS won,
                SUM(value) FILTER (WHERE status = 'won' AND closed_at >= $2 AND closed_at < $3) AS won_amount,
                COUNT(*) FILTER (WHERE status = 'open') AS open
         FROM deal WHERE tenant_id = $1 AND deleted_at IS NULL
         GROUP BY owner_user_id
       ) d ON d.owner_user_id = u.user_id
       LEFT JOIN (
         SELECT owner_user_id, COUNT(*) AS calls FROM activity
         WHERE tenant_id = $1 AND deleted_at IS NULL AND type = 'call'
           AND occurred_at >= $2 AND occurred_at < $3
         GROUP BY owner_user_id
       ) a ON a.owner_user_id = u.user_id
       WHERE u.user_id IS NOT NULL`,
      this.periodParams(period)
    );
    return rows.map(row => ({
      userId: row.user_id ?? '',
      won: num(row.won),
      wonAmount: num(row.won_amount),
      open: num(row.open),
      calls: num(row.calls),
    }));
  }

  async leadLostReasons(period: Period): Promise<CountRow[]> {
    const rows = await this.many(
      `SELECT r.label, COUNT(*) AS count
       FROM lead l
       LEFT JOIN lead_lost_reason r ON r.id = l.lost_reason_id
       WHERE l.tenant_id = $1 AND l.deleted_at IS NULL AND l.status = 'lost'
         AND l.closed_at >= $2 AND l.closed_at < $3
       GROUP BY r.label ORDER BY count DESC LIMIT ${INSIGHT_TOP_REASONS}`,
      this.periodParams(period)
    );
    return rows.map(row => ({ label: row.label, count: num(row.count) }));
  }

  async dealLostReasons(period: Period): Promise<CountRow[]> {
    const rows = await this.many(
      `SELECT lost_reason AS label, COUNT(*) AS count
       FROM deal
       WHERE tenant_id = $1 AND deleted_at IS NULL AND status = 'lost'
         AND closed_at >= $2 AND closed_at < $3
       GROUP BY lost_reason ORDER BY count DESC LIMIT ${INSIGHT_TOP_REASONS}`,
      this.periodParams(period)
    );
    return rows.map(row => ({ label: row.label, count: num(row.count) }));
  }

  async pipelineExists(pipelineId: string): Promise<boolean> {
    const row = await this.one(
      `SELECT COUNT(*) AS count FROM pipeline
       WHERE tenant_id = $1 AND deleted_at IS NULL AND id = $2`,
      [this.context.getTenantId(), pipelineId]
    );
    return num(row.count) > 0;
  }

  async stages(pipelineId: string, period: Period): Promise<StageRow[]> {
    const rows = await this.many(
      `SELECT s.id, s.name, s.sort_order,
              COALESCE(e.entered, 0) AS entered, COALESCE(x.advanced, 0) AS advanced,
              COALESCE(x.lost, 0) AS lost, x.avg_seconds,
              COALESCE(n.open_now, 0) AS open_now, COALESCE(n.stale_now, 0) AS stale_now,
              COALESCE(n.open_value, 0) AS open_value
       FROM pipeline_stage s
       LEFT JOIN (
         SELECT to_stage_id, COUNT(DISTINCT deal_id) AS entered FROM deal_history
         WHERE tenant_id = $1 AND action IN ('created', 'moved', 'reopened')
           AND created_at >= $3 AND created_at < $4
         GROUP BY to_stage_id
       ) e ON e.to_stage_id = s.id
       LEFT JOIN (
         SELECT h.from_stage_id,
                COUNT(*) FILTER (WHERE h.action = 'won' OR (h.action = 'moved' AND t.sort_order > f.sort_order)) AS advanced,
                COUNT(*) FILTER (WHERE h.action = 'lost') AS lost,
                AVG(h.seconds_in_stage) AS avg_seconds
         FROM deal_history h
         JOIN pipeline_stage f ON f.id = h.from_stage_id
         LEFT JOIN pipeline_stage t ON t.id = h.to_stage_id
         WHERE h.tenant_id = $1 AND h.created_at >= $3 AND h.created_at < $4
         GROUP BY h.from_stage_id
       ) x ON x.from_stage_id = s.id
       LEFT JOIN (
         SELECT d.stage_id, COUNT(*) AS open_now, COALESCE(SUM(d.value), 0) AS open_value,
                COUNT(*) FILTER (WHERE st.stale_days IS NOT NULL
                  AND GREATEST(d.stage_entered_at, d.last_activity_at) <= now() - st.stale_days * interval '1 day') AS stale_now
         FROM deal d JOIN pipeline_stage st ON st.id = d.stage_id
         WHERE d.tenant_id = $1 AND d.deleted_at IS NULL AND d.status = 'open'
         GROUP BY d.stage_id
       ) n ON n.stage_id = s.id
       WHERE s.tenant_id = $1 AND s.pipeline_id = $2 AND s.deleted_at IS NULL
       ORDER BY s.sort_order`,
      [this.context.getTenantId(), pipelineId, period.from, period.to]
    );
    return rows.map(row => ({
      stageId: row.id ?? '',
      name: row.name ?? '',
      sortOrder: num(row.sort_order),
      entered: num(row.entered),
      advanced: num(row.advanced),
      lost: num(row.lost),
      avgSecondsInStage: numOrNull(row.avg_seconds),
      openNow: num(row.open_now),
      staleNow: num(row.stale_now),
      openValue: num(row.open_value),
    }));
  }

  async leadConversionTime(period: Period): Promise<DurationFigures> {
    return toDuration(
      await this.one(
        `SELECT ${durationColumns('created_at', 'closed_at')}
         FROM lead
         WHERE tenant_id = $1 AND deleted_at IS NULL AND status = 'converted'
           AND closed_at >= $2 AND closed_at < $3`,
        this.periodParams(period)
      )
    );
  }

  async dealConversionTime(period: Period): Promise<DurationFigures> {
    return toDuration(
      await this.one(
        `SELECT ${durationColumns('created_at', 'closed_at')}
         FROM deal
         WHERE tenant_id = $1 AND deleted_at IS NULL AND status = 'won'
           AND closed_at >= $2 AND closed_at < $3`,
        this.periodParams(period)
      )
    );
  }

  /** Open deals by expected close: overdue, within 30/60/90 days, later, no date. */
  async forecast(pipelineId: string | null): Promise<ForecastRow[]> {
    const [first, second, third] = FORECAST_BUCKET_DAYS;
    const rows = await this.many(
      `SELECT CASE
                WHEN d.expected_close_date IS NULL THEN 'none'
                WHEN d.expected_close_date < current_date THEN 'overdue'
                WHEN d.expected_close_date < current_date + ${first} THEN 'd${first}'
                WHEN d.expected_close_date < current_date + ${second} THEN 'd${second}'
                WHEN d.expected_close_date < current_date + ${third} THEN 'd${third}'
                ELSE 'later'
              END AS bucket,
              COUNT(*) AS count, COALESCE(SUM(d.value), 0) AS value,
              COALESCE(SUM(d.value * COALESCE(d.probability, s.probability) / 100.0), 0) AS weighted
       FROM deal d JOIN pipeline_stage s ON s.id = d.stage_id
       WHERE d.tenant_id = $1 AND d.deleted_at IS NULL AND d.status = 'open'
         AND ($2::uuid IS NULL OR d.pipeline_id = $2::uuid)
       GROUP BY 1`,
      [this.context.getTenantId(), pipelineId]
    );
    return rows.map(row => ({
      bucket: row.bucket ?? 'none',
      count: num(row.count),
      value: num(row.value),
      weighted: Math.round(num(row.weighted)),
    }));
  }

  /** What a person (or the team, for null) reached in a target's dates. */
  async targetActuals(
    userId: string | null,
    period: Period
  ): Promise<TargetActuals> {
    const params = [...this.periodParams(period), userId];
    const [deals, leads] = await Promise.all([
      this.one(
        `SELECT COUNT(*) AS won, COALESCE(SUM(value), 0) AS amount FROM deal
         WHERE tenant_id = $1 AND deleted_at IS NULL AND status = 'won'
           AND closed_at >= $2 AND closed_at < $3
           AND ($4::uuid IS NULL OR owner_user_id = $4::uuid)`,
        params
      ),
      this.one(
        `SELECT COUNT(*) AS converted FROM lead
         WHERE tenant_id = $1 AND deleted_at IS NULL AND status = 'converted'
           AND closed_at >= $2 AND closed_at < $3
           AND ($4::uuid IS NULL OR owner_user_id = $4::uuid)`,
        params
      ),
    ]);
    return {
      wonAmount: num(deals.amount),
      wonDeals: num(deals.won),
      convertedLeads: num(leads.converted),
    };
  }

  private periodParams(period: Period): unknown[] {
    return [this.context.getTenantId(), period.from, period.to];
  }

  private async one(sql: string, params: unknown[]): Promise<Row> {
    const [row] = await this.many(sql, params);
    return row ?? {};
  }

  private many(sql: string, params: unknown[]): Promise<Row[]> {
    return this.data.query(sql, params);
  }
}
