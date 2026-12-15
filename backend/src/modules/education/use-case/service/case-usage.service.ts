import { AppException } from '@modules/base/error-monitoring/domain/exception';

import { Inject, Injectable } from '@nestjs/common';

import {
  DASHBOARD_LIMIT,
  EDUCATION_MESSAGES,
  PERCENT,
  USAGE_HISTORY_MONTHS,
} from '../../domain/constant';
import { CaseService, ServiceCase } from '../../domain/entity';
import { CaseStatus, ServiceKind, ServiceStatus } from '../../domain/enum';
import {
  CASE_LOG_REPOSITORY_TOKEN,
  CaseLogRepositoryPort,
  SERVICE_CASE_REPOSITORY_TOKEN,
  ServiceCaseRepositoryPort,
} from '../../domain/interface';
import {
  isCountedService,
  isGivenService,
  monthOf,
  monthsBetween,
  toDay,
} from '../../domain/util';
import {
  AddServiceRequestDto,
  CaseGoalResponseDto,
  CaseServiceResponseDto,
  CommitmentRowResponseDto,
  CommitmentsQueryRequestDto,
  SaveGoalRequestDto,
  UsageRowResponseDto,
} from '../dto';

import { CaseAccessService } from './case-access.service';

const KINDS = [ServiceKind.SESSION, ServiceKind.FOLLOW_UP];

export const quotaOf = (row: ServiceCase, kind: ServiceKind): number =>
  kind === ServiceKind.SESSION ? row.sessionsPerMonth : row.followUpsPerMonth;

/** Months a file covers up to `until`, newest last. */
export const caseMonths = (row: ServiceCase, until: string): string[] => {
  const end = row.endsOn && row.endsOn < until ? row.endsOn : until;
  return monthsBetween(row.startsOn, end);
};

/** Promised, used, left and expired per month and kind (19.05–19.07). */
export function usageRows(
  row: ServiceCase,
  services: CaseService[],
  today: string
): UsageRowResponseDto[] {
  const current = monthOf(today);
  return caseMonths(row, today)
    .slice(-USAGE_HISTORY_MONTHS)
    .flatMap(month =>
      KINDS.map(kind => {
        const promised = quotaOf(row, kind);
        const used = services.filter(
          item =>
            item.kind === kind &&
            monthOf(item.deliveredOn) === month &&
            isCountedService(item.status)
        ).length;
        const left = Math.max(0, promised - used);
        return {
          month,
          kind,
          promised,
          used,
          remaining: month === current ? left : 0,
          expired: month < current ? left : 0,
        };
      })
    );
}

/** Given services, quotas and the monthly success plan of a file. */
@Injectable()
export class CaseUsageService {
  constructor(
    @Inject(SERVICE_CASE_REPOSITORY_TOKEN)
    private readonly cases: ServiceCaseRepositoryPort,
    @Inject(CASE_LOG_REPOSITORY_TOKEN)
    private readonly log: CaseLogRepositoryPort,
    private readonly access: CaseAccessService
  ) {}

  async services(caseId: string): Promise<CaseServiceResponseDto[]> {
    const row = await this.access.getCase(caseId);
    const items = await this.log.listServices(row.id);
    const userName = await this.access.userNames(
      items.map(item => item.userId)
    );
    return items.map(item => CaseServiceResponseDto.fromEntity(item, userName));
  }

  async usage(caseId: string): Promise<UsageRowResponseDto[]> {
    const row = await this.access.getCase(caseId);
    return usageRows(
      row,
      await this.log.listServices(row.id),
      toDay(new Date())
    );
  }

  async addService(
    caseId: string,
    body: AddServiceRequestDto
  ): Promise<CaseServiceResponseDto> {
    const row = await this.access.getCase(caseId);
    if (row.status !== CaseStatus.ACTIVE) {
      throw AppException.badRequest(EDUCATION_MESSAGES.CASE_NOT_ACTIVE);
    }
    const existing = await this.log.listServices(row.id);
    await this.assertAllowed(row, existing, body);
    const saved = await this.log.addService({
      caseId: row.id,
      kind: body.kind,
      status: body.status,
      deliveredOn: body.deliveredOn,
      compensatesId:
        body.status === ServiceStatus.COMPENSATION
          ? (body.compensatesId ?? null)
          : null,
      note: body.note?.trim() || null,
      userId: this.access.userId(),
    });
    const userName = await this.access.userNames([saved.userId]);
    return CaseServiceResponseDto.fromEntity(saved, userName);
  }

  /** Quota check, and a make-up only for a session the center cancelled (19.10). */
  private async assertAllowed(
    row: ServiceCase,
    existing: CaseService[],
    body: AddServiceRequestDto
  ): Promise<void> {
    if (body.status === ServiceStatus.COMPENSATION) {
      const original = body.compensatesId
        ? await this.log.findService(row.id, body.compensatesId)
        : null;
      const isTaken = existing.some(
        item => item.compensatesId === body.compensatesId
      );
      if (
        !original ||
        isTaken ||
        original.kind !== body.kind ||
        original.status !== ServiceStatus.CANCELLED_BY_CENTER
      ) {
        throw AppException.badRequest(EDUCATION_MESSAGES.COMPENSATION_INVALID);
      }
      return;
    }
    if (!isCountedService(body.status)) return;
    const month = monthOf(body.deliveredOn);
    const used = existing.filter(
      item =>
        item.kind === body.kind &&
        monthOf(item.deliveredOn) === month &&
        isCountedService(item.status)
    ).length;
    if (used >= quotaOf(row, body.kind)) {
      throw AppException.badRequest(EDUCATION_MESSAGES.QUOTA_USED_UP);
    }
  }

  /** Promised against given service per file, for a span of months (19.13). */
  async commitments(
    query: CommitmentsQueryRequestDto
  ): Promise<CommitmentRowResponseDto[]> {
    const today = toDay(new Date());
    const from = query.from ?? monthOf(today);
    const to = query.to ?? monthOf(today);
    const page = await this.cases.findPage(
      { memberUserId: this.access.memberFilter() },
      { page: 1, limit: DASHBOARD_LIMIT }
    );
    const rows = page.items.filter(row => row.status !== CaseStatus.CLOSED);
    const services = await this.log.listServicesSince(
      rows.map(row => row.id),
      `${from}-01`
    );
    const [contactName, userName] = await Promise.all([
      this.access.contactNames(rows.map(row => row.contactId)),
      this.access.userNames(rows.map(row => row.counselorUserId)),
    ]);
    return rows.map(row => {
      const months = caseMonths(row, today).filter(
        month => month >= from && month <= to
      );
      const given = (kind: ServiceKind) =>
        services.filter(
          item =>
            item.caseId === row.id &&
            item.kind === kind &&
            months.includes(monthOf(item.deliveredOn)) &&
            isGivenService(item.status)
        ).length;
      const promisedSessions = row.sessionsPerMonth * months.length;
      const promisedFollowUps = row.followUpsPerMonth * months.length;
      const givenSessions = given(ServiceKind.SESSION);
      const givenFollowUps = given(ServiceKind.FOLLOW_UP);
      const promised = promisedSessions + promisedFollowUps;
      return {
        caseId: row.id,
        title: row.title,
        contactName: contactName(row.contactId),
        counselorName: userName(row.counselorUserId),
        promisedSessions,
        givenSessions,
        promisedFollowUps,
        givenFollowUps,
        percent: promised
          ? Math.round(((givenSessions + givenFollowUps) / promised) * PERCENT)
          : null,
      };
    });
  }

  async goals(caseId: string): Promise<CaseGoalResponseDto[]> {
    const row = await this.access.getCase(caseId);
    const goals = await this.log.listGoals(row.id);
    const userName = await this.access.userNames(
      goals.map(goal => goal.ownerUserId)
    );
    return goals.map(goal => CaseGoalResponseDto.fromEntity(goal, userName));
  }

  /** A goal of the success plan (25.21); goalId updates one. */
  async saveGoal(
    caseId: string,
    body: SaveGoalRequestDto,
    goalId?: string
  ): Promise<CaseGoalResponseDto> {
    const row = await this.access.getCase(caseId);
    if (goalId && !(await this.log.findGoal(row.id, goalId))) {
      throw AppException.notFound(EDUCATION_MESSAGES.GOAL_NOT_FOUND);
    }
    await this.access.assertMembers([body.ownerUserId]);
    const saved = await this.log.saveGoal({
      ...(goalId ? { id: goalId } : {}),
      caseId: row.id,
      month: body.month,
      title: body.title.trim(),
      ownerUserId: body.ownerUserId,
      actions: body.actions?.trim() || null,
      result: body.result?.trim() || null,
      ...(body.status ? { status: body.status } : {}),
    });
    const userName = await this.access.userNames([saved.ownerUserId]);
    return CaseGoalResponseDto.fromEntity(saved, userName);
  }
}
