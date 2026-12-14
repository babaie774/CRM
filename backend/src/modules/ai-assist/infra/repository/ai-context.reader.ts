import { RequestContextService } from '@modules/base/request-context/use-case/service';

import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import {
  AI_MESSAGES as M,
  HISTORY_DAYS,
  MS_IN_DAY,
  SCORE_LIST_LIMIT,
} from '../../domain/constant';
import {
  AiContextReaderPort,
  CallContext,
  DateRange,
  Evidence,
  MetricRow,
  ScoredItem,
  SubjectContext,
} from '../../domain/interface';
import { scoreDealRisk, scoreLead } from '../../domain/util';

import {
  ACTIVITY_SQL,
  CALL_SQL,
  DEAL_RISK_SQL,
  DEAL_SQL,
  LEAD_PRIORITY_SQL,
  LEAD_SQL,
  METRICS_SQL,
} from './ai-context.sql';

type Row = Record<string, unknown>;

const str = (value: unknown): string | null =>
  value === null || value === undefined || value === '' ? null : String(value);
const int = (value: unknown): number => Number(value ?? 0);

const facts = (pairs: [string, unknown][]): Evidence[] =>
  pairs
    .map(([label, value]) => ({ label, value: str(value) ?? '' }))
    .filter(item => item.value);

const byScore = (items: ScoredItem[]): ScoredItem[] =>
  items.sort((a, b) => b.score - a.score).slice(0, SCORE_LIST_LIMIT);

@Injectable()
export class AiContextReader implements AiContextReaderPort {
  constructor(
    @InjectDataSource() private readonly data: DataSource,
    private readonly context: RequestContextService
  ) {}

  async call(id: string, ownerUserId?: string): Promise<CallContext | null> {
    const [row] = await this.rows(CALL_SQL, [id, ownerUserId ?? null]);
    if (!row) return null;
    return {
      id: String(row.id),
      userId: str(row.user_id),
      contactId: str(row.contact_id),
      leadId: str(row.lead_id),
      customerNumber: String(row.customer_number),
      recordingUrl: str(row.recording_url),
      startedAt: row.started_at as Date,
    };
  }

  async lead(id: string, ownerUserId?: string): Promise<SubjectContext | null> {
    const [row] = await this.rows(LEAD_SQL, [id, ownerUserId ?? null]);
    if (!row) return null;
    return {
      id: String(row.id),
      ownerUserId: str(row.owner_user_id),
      contactId: String(row.contact_id),
      facts: facts([
        [M.E_CONTACT, row.contact_name],
        [M.E_STATUS, row.status],
        [M.E_TOPIC, row.topic],
        [M.E_NEED, row.need],
      ]),
    };
  }

  async deal(id: string, ownerUserId?: string): Promise<SubjectContext | null> {
    const [row] = await this.rows(DEAL_SQL, [id, ownerUserId ?? null]);
    if (!row) return null;
    return {
      id: String(row.id),
      ownerUserId: str(row.owner_user_id),
      contactId: String(row.contact_id),
      facts: facts([
        [M.E_CONTACT, row.contact_name],
        [M.E_TOPIC, row.title],
        [M.E_STAGE, row.stage_name],
        [M.E_STATUS, row.status],
        [M.E_VALUE, row.value],
      ]),
    };
  }

  async recentActivity(contactId: string, limit: number): Promise<string[]> {
    const rows = await this.rows(ACTIVITY_SQL, [contactId, limit]);
    return rows.map(row =>
      [row.type, row.subject, row.body]
        .map(value => str(value))
        .filter(Boolean)
        .join(': ')
    );
  }

  async metrics(current: DateRange, previous: DateRange): Promise<MetricRow[]> {
    const rows = await this.rows(METRICS_SQL, [
      current.from,
      current.to,
      previous.from,
      previous.to,
    ]);
    return rows.map(row => ({
      userId: str(row.user_id),
      leads: int(row.leads),
      leadsPrev: int(row.leads_prev),
      won: int(row.won),
      wonPrev: int(row.won_prev),
      lost: int(row.lost),
      lostPrev: int(row.lost_prev),
      dealsWon: int(row.deals_won),
      dealsWonPrev: int(row.deals_won_prev),
      dealValue: int(row.deal_value),
      dealValuePrev: int(row.deal_value_prev),
      calls: int(row.calls),
      callsPrev: int(row.calls_prev),
    }));
  }

  async leadPriority(ownerUserId?: string): Promise<ScoredItem[]> {
    const since = new Date(Date.now() - HISTORY_DAYS * MS_IN_DAY);
    const rows = await this.rows(LEAD_PRIORITY_SQL, [
      ownerUserId ?? null,
      since,
    ]);
    return byScore(
      rows.map(row =>
        scoreLead({
          id: String(row.id),
          title: String(row.title),
          ownerUserId: str(row.owner_user_id),
          sourceRate: row.source_rate === null ? null : Number(row.source_rate),
          ageDays: int(row.age_days),
          hasResponse: Boolean(row.has_response),
          readiness: str(row.readiness),
          score: row.score === null ? null : int(row.score),
        })
      )
    );
  }

  async dealRisk(ownerUserId?: string): Promise<ScoredItem[]> {
    const rows = await this.rows(DEAL_RISK_SQL, [ownerUserId ?? null]);
    return byScore(
      rows.map(row =>
        scoreDealRisk({
          id: String(row.id),
          title: String(row.title),
          ownerUserId: str(row.owner_user_id),
          staleDays: int(row.stale_days),
          stageDays: int(row.stage_days),
          isClosePassed: Boolean(row.is_close_passed),
          overdueTasks: int(row.overdue_tasks),
          probability: row.probability === null ? null : int(row.probability),
        })
      )
    );
  }

  private rows(sql: string, params: unknown[]): Promise<Row[]> {
    return this.data.query(sql, [this.context.getTenantId(), ...params]);
  }
}
