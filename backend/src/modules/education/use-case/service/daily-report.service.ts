import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { Page } from '@modules/base/repository/domain/interface';

import { Inject, Injectable } from '@nestjs/common';

import { EDUCATION_MESSAGES } from '../../domain/constant';
import { DailyReport } from '../../domain/entity';
import { ReportAuthor } from '../../domain/enum';
import {
  DAILY_REPORT_REPOSITORY_TOKEN,
  DailyReportRepositoryPort,
  STUDY_PLAN_REPOSITORY_TOKEN,
  StudyPlanRepositoryPort,
} from '../../domain/interface';
import { addDays, toDay } from '../../domain/util';
import {
  DailyReportResponseDto,
  FeedbackRequestDto,
  ReportListQueryRequestDto,
  SaveDailyReportRequestDto,
  StaffDailyReportRequestDto,
} from '../dto';

import { CaseAccessService } from './case-access.service';

/** Daily reports (22.06–22.08) and the counselor's feedback on them (22.09). */
@Injectable()
export class DailyReportService {
  constructor(
    @Inject(DAILY_REPORT_REPOSITORY_TOKEN)
    private readonly reports: DailyReportRepositoryPort,
    @Inject(STUDY_PLAN_REPOSITORY_TOKEN)
    private readonly plans: StudyPlanRepositoryPort,
    private readonly access: CaseAccessService
  ) {}

  async list(
    query: ReportListQueryRequestDto
  ): Promise<Page<DailyReportResponseDto>> {
    if (query.contactId) await this.access.assertStudent(query.contactId);
    const page = await this.reports.findPage(
      {
        contactId: query.contactId,
        contactIds: query.contactId
          ? undefined
          : await this.access.myContactIds(),
        from: query.from,
        to: query.to,
        hasNoFeedback: query.hasNoFeedback,
      },
      query.toPageRequest()
    );
    return { ...page, items: await this.toResponses(page.items) };
  }

  /** Reports without the staff access check; callers check access first. */
  listRaw(filter: { contactId: string; from: string }): Promise<DailyReport[]> {
    return this.reports.list(filter);
  }

  /** Staff write a report for a student who sent it another way. */
  async saveByStaff(
    body: StaffDailyReportRequestDto
  ): Promise<DailyReportResponseDto> {
    await this.access.assertStudent(body.contactId);
    const saved = await this.saveFor(body.contactId, body, ReportAuthor.STAFF);
    return (await this.toResponses([saved]))[0];
  }

  async feedback(
    id: string,
    body: FeedbackRequestDto
  ): Promise<DailyReportResponseDto> {
    const row = await this.reports.findById(id);
    if (!row) throw AppException.notFound(EDUCATION_MESSAGES.REPORT_NOT_FOUND);
    await this.access.assertStudent(row.contactId);
    const saved = await this.reports.save({
      id: row.id,
      feedback: body.feedback.trim(),
      feedbackByUserId: this.access.userId(),
      feedbackAt: new Date(),
    });
    return (await this.toResponses([saved]))[0];
  }

  /**
   * One report per student and day, checked against the plan visible that
   * day. Saving again replaces the marks and keeps the feedback.
   */
  async saveFor(
    contactId: string,
    body: SaveDailyReportRequestDto,
    author: ReportAuthor
  ): Promise<DailyReport> {
    const now = new Date();
    if (body.reportDate > addDays(toDay(now), 1)) {
      throw AppException.badRequest(EDUCATION_MESSAGES.REPORT_FUTURE);
    }
    const plan = await this.plans.findVisibleForDay(
      contactId,
      body.reportDate,
      now
    );
    const itemCount = plan?.items.length ?? 0;
    if (body.entries.some(entry => entry.itemIndex >= itemCount)) {
      throw AppException.badRequest(EDUCATION_MESSAGES.REPORT_ITEM_INVALID);
    }
    const current = await this.reports.findByDay(contactId, body.reportDate);
    const entries = body.entries.map(entry => ({ ...entry }));
    return this.reports.save({
      ...(current ? { id: current.id } : {}),
      contactId,
      planId: plan?.id ?? null,
      reportDate: body.reportDate,
      entries,
      studyMinutes: entries.reduce((sum, entry) => sum + entry.minutes, 0),
      testCount: entries.reduce(
        (sum, entry) => sum + entry.correct + entry.wrong + entry.blank,
        0
      ),
      correctCount: entries.reduce((sum, entry) => sum + entry.correct, 0),
      summary: body.summary?.trim() || null,
      delayReason: body.delayReason?.trim() || null,
      author,
    });
  }

  async toResponses(rows: DailyReport[]): Promise<DailyReportResponseDto[]> {
    const [contactName, userName] = await Promise.all([
      this.access.contactNames(rows.map(row => row.contactId)),
      this.access.userNames(rows.map(row => row.feedbackByUserId)),
    ]);
    return rows.map(row =>
      DailyReportResponseDto.fromEntity(
        row,
        contactName(row.contactId),
        userName
      )
    );
  }
}
