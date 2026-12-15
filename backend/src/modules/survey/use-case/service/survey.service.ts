import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';
import {
  CONTACT_REFERENCE_PORT,
  ContactReferencePort,
} from '@modules/contact/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  SURVEY_LINK_PLACEHOLDER,
  SURVEY_MESSAGES as M,
  SURVEY_SCORE_MAX,
  SurveyTrigger,
} from '../../domain/constant';
import { SurveySettings } from '../../domain/entity';
import {
  SURVEY_REPORT_REPOSITORY_TOKEN,
  SURVEY_STORE_PORT,
  SurveyReportRepositoryPort,
  SurveyStorePort,
} from '../../domain/interface';
import {
  SaveSurveySettingsRequestDto,
  SurveyAnswerListQueryRequestDto,
  SurveyAnswerResponseDto,
  SurveySettingsResponseDto,
  SurveySummaryResponseDto,
} from '../dto';

const DEFAULT_SUMMARY_DAYS = 30;
const MS_IN_DAY = 86_400_000;
const AVERAGE_DIGITS = 100;

/** Satisfaction survey settings and report (20.11). */
@Injectable()
export class SurveyService {
  constructor(
    @Inject(SURVEY_STORE_PORT) private readonly store: SurveyStorePort,
    @Inject(SURVEY_REPORT_REPOSITORY_TOKEN)
    private readonly reports: SurveyReportRepositoryPort,
    @Inject(CONTACT_REFERENCE_PORT)
    private readonly contacts: ContactReferencePort
  ) {}

  async settings(): Promise<SurveySettingsResponseDto> {
    const row = await this.store.of(SurveySettings).findOne({});
    return {
      afterInvoicePaid: row?.afterInvoicePaid ?? false,
      afterVisitClosed: row?.afterVisitClosed ?? false,
      afterTicketClosed: row?.afterTicketClosed ?? false,
      afterAppointmentAttended: row?.afterAppointmentAttended ?? false,
      messageText: row?.messageText ?? M.DEFAULT_TEXT,
    };
  }

  async saveSettings(
    input: SaveSurveySettingsRequestDto
  ): Promise<SurveySettingsResponseDto> {
    const messageText = input.messageText.trim();
    if (!messageText.includes(SURVEY_LINK_PLACEHOLDER)) {
      throw AppException.badRequest(M.NEEDS_LINK);
    }
    const settings = this.store.of(SurveySettings);
    const values = { ...input, messageText };
    const row = await settings.findOne({});
    if (row) await settings.save(Object.assign(row, values));
    else await settings.create({ ...values, scannedUntil: new Date() });
    return this.settings();
  }

  async summary(
    days = DEFAULT_SUMMARY_DAYS
  ): Promise<SurveySummaryResponseDto> {
    const from = new Date(Date.now() - days * MS_IN_DAY);
    const [counts, sent] = await Promise.all([
      this.reports.countScores(from),
      this.reports.countSent(from),
    ]);
    const scoreCounts = Array.from({ length: SURVEY_SCORE_MAX }, () => 0);
    counts.forEach(row => {
      scoreCounts[row.score - 1] += row.count;
    });
    const byTrigger = Object.values(SurveyTrigger).map(trigger => {
      const rows = counts.filter(row => row.trigger === trigger);
      return { trigger, ...average(rows) };
    });
    return { sent, scoreCounts, byTrigger, ...average(counts) };
  }

  async answers(
    query: SurveyAnswerListQueryRequestDto
  ): Promise<Page<SurveyAnswerResponseDto>> {
    const page = await this.reports.findAnswered(query);
    const names = await this.contacts.findNames(
      page.items.map(row => row.contactId)
    );
    return {
      ...page,
      items: page.items.map(row => ({
        id: row.id,
        trigger: row.trigger,
        relatedId: row.relatedId,
        contactId: row.contactId,
        contactName: names.get(row.contactId) ?? null,
        score: row.score ?? 0,
        comment: row.comment,
        sentAt: row.sentAt.toISOString(),
        answeredAt: (row.answeredAt ?? row.sentAt).toISOString(),
      })),
    };
  }
}

const average = (
  rows: { score: number; count: number }[]
): { answered: number; averageScore: number | null } => {
  const answered = rows.reduce((sum, row) => sum + row.count, 0);
  const total = rows.reduce((sum, row) => sum + row.score * row.count, 0);
  return {
    answered,
    averageScore: answered
      ? Math.round((total / answered) * AVERAGE_DIGITS) / AVERAGE_DIGITS
      : null,
  };
};
