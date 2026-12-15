import {
  PORTAL_ACTIVITY_PORT,
  PortalActivityPort,
} from '@modules/portal/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  DAYS_IN_WEEK,
  DASHBOARD_LIMIT,
  PORTAL_IDLE_DAYS,
  PROGRESS_WINDOW_DAYS,
} from '../../domain/constant';
import {
  CaseService,
  DailyReport,
  ServiceCase,
  StudyPlan,
} from '../../domain/entity';
import { CaseType, ServiceKind, ServiceStatus } from '../../domain/enum';
import {
  CASE_LOG_REPOSITORY_TOKEN,
  CaseLogRepositoryPort,
  DAILY_REPORT_REPOSITORY_TOKEN,
  DailyReportRepositoryPort,
  SERVICE_CASE_REPOSITORY_TOKEN,
  ServiceCaseRepositoryPort,
  STUDY_PLAN_REPOSITORY_TOKEN,
  StudentDayFacts,
  StudyPlanRepositoryPort,
} from '../../domain/interface';
import {
  addDays,
  daysBetween,
  healthOf,
  isCountedService,
  monthOf,
  planCompletion,
  toDay,
} from '../../domain/util';
import { DashboardRowResponseDto } from '../dto';

import { CaseAccessService, NameLookup } from './case-access.service';
import { EducationSettingsService } from './education-settings.service';

interface Window {
  from: string;
  today: string;
}

interface BoardData {
  facts: StudentDayFacts[];
  plans: StudyPlan[];
  reports: DailyReport[];
  portal: Map<string, Date>;
  requests: Map<string, number>;
  services: CaseService[];
  missingReportDays: number;
  contactName: NameLookup;
  userName: NameLookup;
}

/** Plan items due in the window, with their day. */
const dueItems = (plans: StudyPlan[], window: Window): number =>
  plans.reduce(
    (sum, plan) =>
      sum +
      plan.items.filter(item => {
        const day = addDays(plan.weekStart, item.day);
        return day >= window.from && day <= window.today;
      }).length,
    0
  );

/** The counselor's board: progress, engagement and health per student (22.12, 22.16, 25.20, 25.27). */
@Injectable()
export class EducationDashboardService {
  constructor(
    @Inject(SERVICE_CASE_REPOSITORY_TOKEN)
    private readonly cases: ServiceCaseRepositoryPort,
    @Inject(CASE_LOG_REPOSITORY_TOKEN)
    private readonly log: CaseLogRepositoryPort,
    @Inject(STUDY_PLAN_REPOSITORY_TOKEN)
    private readonly plans: StudyPlanRepositoryPort,
    @Inject(DAILY_REPORT_REPOSITORY_TOKEN)
    private readonly reports: DailyReportRepositoryPort,
    @Inject(PORTAL_ACTIVITY_PORT) private readonly portal: PortalActivityPort,
    private readonly settings: EducationSettingsService,
    private readonly access: CaseAccessService
  ) {}

  async board(): Promise<DashboardRowResponseDto[]> {
    const now = new Date();
    const today = toDay(now);
    const window = { from: addDays(today, 1 - PROGRESS_WINDOW_DAYS), today };
    const rows = (
      await this.cases.listActive({
        memberUserId: this.access.memberFilter(),
        limit: DASHBOARD_LIMIT,
      })
    ).filter(row => row.caseType === CaseType.EDUCATION);
    const data = await this.load(rows, window, now);
    return rows.map(row => this.toRow(row, data, window));
  }

  private async load(
    rows: ServiceCase[],
    window: Window,
    now: Date
  ): Promise<BoardData> {
    const contactIds = [...new Set(rows.map(row => row.contactId))];
    const [facts, plans, reports, portal, requests, services, settings] =
      await Promise.all([
        this.reports.dayFacts(contactIds, window.today, PROGRESS_WINDOW_DAYS),
        this.plans.listVisibleSince(
          contactIds,
          addDays(window.from, -DAYS_IN_WEEK),
          now
        ),
        this.reports.list({ contactIds, from: window.from, to: window.today }),
        this.portal.lastUsedByContacts(contactIds),
        this.plans.countOpenRequests(contactIds),
        this.log.listServicesSince(
          rows.map(row => row.id),
          `${monthOf(window.today)}-01`
        ),
        this.settings.load(),
      ]);
    const [contactName, userName] = await Promise.all([
      this.access.contactNames(contactIds),
      this.access.userNames(rows.map(row => row.counselorUserId)),
    ]);
    return {
      facts,
      plans,
      reports,
      portal,
      requests,
      services,
      missingReportDays: settings.missingReportDays,
      contactName,
      userName,
    };
  }

  private toRow(
    row: ServiceCase,
    data: BoardData,
    window: Window
  ): DashboardRowResponseDto {
    const fact = data.facts.find(item => item.contactId === row.contactId);
    const completion = planCompletion(
      dueItems(
        data.plans.filter(plan => plan.contactId === row.contactId),
        window
      ),
      data.reports
        .filter(report => report.contactId === row.contactId)
        .flatMap(report => report.entries)
    );
    const lastPortalAt = data.portal.get(row.contactId) ?? null;
    const mine = data.services.filter(item => item.caseId === row.id);
    const openRequests = data.requests.get(row.contactId) ?? 0;
    const health = healthOf({
      daysSinceReport: fact?.lastReportDate
        ? daysBetween(fact.lastReportDate, window.today)
        : null,
      missingReportDays: data.missingReportDays,
      completion,
      clientCancelsThisMonth: mine.filter(
        item => item.status === ServiceStatus.CANCELLED_BY_CLIENT
      ).length,
      daysSincePortal: lastPortalAt
        ? daysBetween(toDay(lastPortalAt), window.today)
        : null,
      portalIdleDays: PORTAL_IDLE_DAYS,
      openRequests,
    });
    return {
      caseId: row.id,
      contactId: row.contactId,
      contactName: data.contactName(row.contactId),
      counselorName: data.userName(row.counselorUserId),
      tier: row.tier,
      completion,
      minutesThisWeek: fact?.minutesThisWindow ?? 0,
      minutesLastWeek: fact?.minutesLastWindow ?? 0,
      lastReportDate: fact?.lastReportDate ?? null,
      lastPortalAt,
      openRequests,
      sessionsUsed: this.sessionsUsed(mine),
      sessionsPromised: row.sessionsPerMonth,
      healthScore: health.score,
      healthLevel: health.level,
      healthReasons: health.reasons,
    };
  }

  private sessionsUsed(services: CaseService[]): number {
    return services.filter(
      item => item.kind === ServiceKind.SESSION && isCountedService(item.status)
    ).length;
  }
}
