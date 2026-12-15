import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';

import { SurveyTrigger } from '../../domain/constant';
import { SurveySettings } from '../../domain/entity';
import {
  SurveyCandidate,
  SurveyJobRepositoryPort,
} from '../../domain/interface';

/**
 * Rows that just reached the state a survey follows. Every query is for one
 * tenant (tenant_id = $1) and skips rows that already have a survey.
 */
const candidateSql = (table: string, condition: string): string => `
  SELECT r.id AS "relatedId", r.contact_id AS "contactId"
  FROM ${table} r
  WHERE r.tenant_id = $1 AND r.deleted_at IS NULL AND r.contact_id IS NOT NULL
    AND ${condition}
    AND r.updated_at > $2 AND r.updated_at <= $3
    AND NOT EXISTS (
      SELECT 1 FROM survey_request s
      WHERE s.tenant_id = r.tenant_id AND s.trigger = $4 AND s.related_id = r.id
    )
  ORDER BY r.updated_at
  LIMIT $5`;

const CANDIDATE_SQL: Record<SurveyTrigger, string> = {
  [SurveyTrigger.INVOICE_PAID]: candidateSql(
    'invoice',
    "r.kind = 'invoice' AND r.status = 'paid'"
  ),
  [SurveyTrigger.VISIT_CLOSED]: candidateSql(
    'clinic_visit',
    "r.status = 'closed'"
  ),
  [SurveyTrigger.TICKET_CLOSED]: candidateSql(
    'ticket',
    "r.status IN ('resolved', 'closed')"
  ),
  [SurveyTrigger.APPOINTMENT_ATTENDED]: candidateSql(
    'appointment',
    "r.status = 'attended'"
  ),
};

/** Worker only: reads settings of every business, then works per tenant. */
@Injectable()
export class SurveyJobRepository implements SurveyJobRepositoryPort {
  constructor(
    @InjectRepository(SurveySettings)
    private readonly settings: Repository<SurveySettings>,
    private readonly dataSource: DataSource
  ) {}

  findEnabledSettings(limit: number): Promise<SurveySettings[]> {
    return this.settings
      .createQueryBuilder('settings')
      .where(
        '(settings.afterInvoicePaid OR settings.afterVisitClosed OR settings.afterTicketClosed OR settings.afterAppointmentAttended)'
      )
      .orderBy('settings.scannedUntil', 'ASC', 'NULLS FIRST')
      .take(limit)
      .getMany();
  }

  findCandidates(
    tenantId: string,
    trigger: SurveyTrigger,
    window: { since: Date; until: Date },
    limit: number
  ): Promise<SurveyCandidate[]> {
    return this.dataSource.query<SurveyCandidate[]>(CANDIDATE_SQL[trigger], [
      tenantId,
      window.since,
      window.until,
      trigger,
      limit,
    ]);
  }

  async markScanned(settingsId: string, until: Date): Promise<void> {
    await this.settings.update({ id: settingsId }, { scannedUntil: until });
  }
}
