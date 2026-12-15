import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  DASHBOARD_LIMIT,
  EDUCATION_MESSAGES,
  PORTAL_PLAN_LIMIT,
  PORTAL_REPORT_DAYS,
} from '../../domain/constant';
import { CaseStatus, ReportAuthor } from '../../domain/enum';
import {
  CASE_LOG_REPOSITORY_TOKEN,
  CaseLogRepositoryPort,
  SERVICE_CASE_REPOSITORY_TOKEN,
  ServiceCaseRepositoryPort,
  STUDENT_RECORD_REPOSITORY_TOKEN,
  STUDY_PLAN_REPOSITORY_TOKEN,
  StudentRecordRepositoryPort,
  StudyPlanRepositoryPort,
} from '../../domain/interface';
import { addDays, toDay } from '../../domain/util';
import {
  ChangeRequestResponseDto,
  DailyReportResponseDto,
  PortalChangeRequestDto,
  PortalPlanResponseDto,
  PortalServiceResponseDto,
  ProgressReportResponseDto,
  SaveDailyReportRequestDto,
} from '../dto';

import { usageRows } from './case-usage.service';
import { DailyReportService } from './daily-report.service';
import { PortalEducationService } from './portal-education.service';

/** What a student or a permitted parent sees and sends in the portal (21.03, 21.06, 22.05–22.08, 22.13, 22.15, 25.24). */
@Injectable()
export class PortalStudyService {
  constructor(
    private readonly portal: PortalEducationService,
    @Inject(STUDY_PLAN_REPOSITORY_TOKEN)
    private readonly planStore: StudyPlanRepositoryPort,
    @Inject(STUDENT_RECORD_REPOSITORY_TOKEN)
    private readonly records: StudentRecordRepositoryPort,
    @Inject(SERVICE_CASE_REPOSITORY_TOKEN)
    private readonly cases: ServiceCaseRepositoryPort,
    @Inject(CASE_LOG_REPOSITORY_TOKEN)
    private readonly log: CaseLogRepositoryPort,
    private readonly reports: DailyReportService
  ) {}

  plans(studentId: string): Promise<PortalPlanResponseDto[]> {
    return this.portal.run(async actor => {
      await this.portal.assertPart(actor, studentId, 'plans');
      const rows = await this.planStore.listVisible(
        studentId,
        new Date(),
        PORTAL_PLAN_LIMIT
      );
      return rows.map(row => PortalPlanResponseDto.fromEntity(row));
    });
  }

  /** The student opened or confirmed their plan (25.24); first time counts. */
  markPlan(
    planId: string,
    isAcknowledged: boolean
  ): Promise<PortalPlanResponseDto> {
    return this.portal.run(async actor => {
      const [plan] = (
        await this.planStore.listVisible(
          actor.contactId,
          new Date(),
          PORTAL_PLAN_LIMIT
        )
      ).filter(row => row.id === planId);
      if (!plan) throw AppException.notFound(EDUCATION_MESSAGES.PLAN_NOT_FOUND);
      const now = new Date();
      plan.seenAt ??= now;
      if (isAcknowledged) plan.acknowledgedAt ??= now;
      return PortalPlanResponseDto.fromEntity(await this.planStore.save(plan));
    });
  }

  reportsOf(studentId: string): Promise<DailyReportResponseDto[]> {
    return this.portal.run(async actor => {
      await this.portal.assertPart(actor, studentId, 'reports');
      const today = toDay(new Date());
      const rows = await this.reports.listRaw({
        contactId: studentId,
        from: addDays(today, -PORTAL_REPORT_DAYS),
      });
      return this.reports.toResponses(rows);
    });
  }

  /** Only the student writes their own report. */
  saveReport(body: SaveDailyReportRequestDto): Promise<DailyReportResponseDto> {
    return this.portal.run(async actor => {
      const saved = await this.reports.saveFor(
        actor.contactId,
        body,
        ReportAuthor.STUDENT
      );
      return (await this.reports.toResponses([saved]))[0];
    });
  }

  requestChange(
    body: PortalChangeRequestDto
  ): Promise<ChangeRequestResponseDto> {
    return this.portal.run(async actor => {
      const isVisible = (
        await this.planStore.listVisible(
          actor.contactId,
          new Date(),
          PORTAL_PLAN_LIMIT
        )
      ).some(row => row.id === body.planId);
      if (!isVisible) {
        throw AppException.notFound(EDUCATION_MESSAGES.PLAN_NOT_FOUND);
      }
      const saved = await this.planStore.saveRequest({
        planId: body.planId,
        contactId: actor.contactId,
        text: body.text.trim(),
      });
      return ChangeRequestResponseDto.fromEntity(saved, null);
    });
  }

  myRequests(): Promise<ChangeRequestResponseDto[]> {
    return this.portal.run(async actor => {
      const rows = await this.planStore.findRequests({
        contactId: actor.contactId,
      });
      return rows.map(row => ChangeRequestResponseDto.fromEntity(row, null));
    });
  }

  progress(studentId: string): Promise<ProgressReportResponseDto[]> {
    return this.portal.run(async actor => {
      await this.portal.assertPart(actor, studentId, 'progress');
      const rows = await this.records.listProgress(studentId, true);
      return rows.map(row => ProgressReportResponseDto.fromEntity(row));
    });
  }

  services(studentId: string): Promise<PortalServiceResponseDto[]> {
    return this.portal.run(async actor => {
      await this.portal.assertPart(actor, studentId, 'services');
      const page = await this.cases.findPage(
        { contactId: studentId },
        { page: 1, limit: DASHBOARD_LIMIT }
      );
      const today = toDay(new Date());
      const open = page.items.filter(row => row.status !== CaseStatus.CLOSED);
      const earliest = open.reduce(
        (first, row) => (row.startsOn < first ? row.startsOn : first),
        today
      );
      const services = await this.log.listServicesSince(
        open.map(row => row.id),
        earliest
      );
      return open.map(row => ({
        title: row.title,
        caseType: row.caseType,
        tier: row.tier,
        status: row.status,
        startsOn: row.startsOn,
        endsOn: row.endsOn,
        usage: usageRows(
          row,
          services.filter(item => item.caseId === row.id),
          today
        ),
      }));
    });
  }
}
