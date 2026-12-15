import {
  ORG_UNIT_DIRECTORY_PORT,
  OrgUnitDirectoryPort,
} from '@modules/access/use-case/port';
import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import {
  AccessSection,
  DataScope,
  PackageKey,
} from '@modules/base/auth/domain/enum';
import {
  percentChange,
  Period,
  periodDays,
  previousPeriod,
  toPeriod,
} from '@modules/base/core/domain/util';
import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  USER_DIRECTORY_PORT,
  UserDirectoryPort,
} from '@modules/identity/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import { REPORT_MAX_RANGE_DAYS, REPORT_MESSAGES } from '../../domain/constant';
import {
  CallFilter,
  DealFigures,
  OwnerFilter,
  REPORT_REPOSITORY_TOKEN,
  ReportRepositoryPort,
  SalesFigures,
} from '../../domain/interface';
import {
  CallReportQueryRequestDto,
  CallReportResponseDto,
  ReportFigureResponseDto,
  ReportRangeQueryRequestDto,
  SalesReportResponseDto,
} from '../dto';

const figure = (
  current: number,
  previous: number
): ReportFigureResponseDto => ({
  current,
  previous,
  changePercent: percentChange(current, previous),
});

const compare = <T extends object>(
  current: T,
  previous: T
): Record<keyof T, ReportFigureResponseDto> =>
  Object.fromEntries(
    Object.keys(current).map(key => [
      key,
      figure(
        current[key as keyof T] as number,
        previous[key as keyof T] as number
      ),
    ])
  ) as Record<keyof T, ReportFigureResponseDto>;

/** Sales overview (13.01) and calls report (13.06), each compared with the period before. */
@Injectable()
export class ReportService {
  constructor(
    @Inject(REPORT_REPOSITORY_TOKEN)
    private readonly reports: ReportRepositoryPort,
    @Inject(USER_DIRECTORY_PORT) private readonly users: UserDirectoryPort,
    @Inject(ORG_UNIT_DIRECTORY_PORT)
    private readonly units: OrgUnitDirectoryPort,
    private readonly context: RequestContextService
  ) {}

  async sales(
    query: ReportRangeQueryRequestDto
  ): Promise<SalesReportResponseDto> {
    const period = this.toPeriod(query);
    const before = previousPeriod(period);
    const owners = await this.owners(query.unitId);
    const [current, previous] = await Promise.all([
      this.reports.salesFigures(period, owners),
      this.reports.salesFigures(before, owners),
    ]);
    const sales = compare<SalesFigures>(current, previous);
    const deals = await this.dealFigures(period, before, owners);
    return {
      from: query.from,
      to: query.to,
      days: periodDays(period),
      ...sales,
      dealsOpened: deals?.dealsOpened ?? null,
      dealsWon: deals?.dealsWon ?? null,
      dealsWonAmount: deals?.dealsWonAmount ?? null,
    };
  }

  async calls(
    query: CallReportQueryRequestDto
  ): Promise<CallReportResponseDto> {
    const period = this.toPeriod(query);
    const filter = this.callFilter(query, await this.owners(query.unitId));
    const [totals, previousTotals, byUser, byOutcome] = await Promise.all([
      this.reports.callTotals(period, filter),
      this.reports.callTotals(previousPeriod(period), filter),
      this.reports.callsByUser(period, filter),
      this.reports.callsByOutcome(period, filter),
    ]);
    const names = await this.users.findNames(byUser.map(row => row.userId));
    return {
      from: query.from,
      to: query.to,
      totals,
      previousTotals,
      byUser: byUser.map(row => ({
        ...row,
        userName: names.get(row.userId) ?? null,
      })),
      byOutcome,
    };
  }

  private async dealFigures(
    period: Period,
    before: Period,
    owners: OwnerFilter
  ): Promise<Record<keyof DealFigures, ReportFigureResponseDto> | null> {
    if (!this.context.getActor().packages.includes(PackageKey.MARKETING)) {
      return null;
    }
    const [current, previous] = await Promise.all([
      this.reports.dealFigures(period, owners),
      this.reports.dealFigures(before, owners),
    ]);
    return compare<DealFigures>(current, previous);
  }

  /** AGENT users always get their own calls only. */
  private callFilter(
    query: CallReportQueryRequestDto,
    owners: OwnerFilter
  ): CallFilter {
    const actor = this.context.getActor();
    return TENANT_WIDE_ROLES.includes(actor.role)
      ? { ownerUserId: query.ownerUserId, owners }
      : { ownerUserId: actor.userId, owners };
  }

  /**
   * The chosen branch (16.03), narrowed to what a custom role may see in
   * reports. Null means the whole organization.
   */
  private async owners(unitId?: string): Promise<OwnerFilter> {
    const chosen = unitId ? await this.units.userIdsUnder(unitId) : null;
    const allowed = this.reportScope();
    if (!allowed) return chosen;
    if (!chosen) return allowed;
    return chosen.filter(id => allowed.includes(id));
  }

  /** Owners a custom role may see in reports; null when it is not limited. */
  private reportScope(): OwnerFilter {
    const actor = this.context.getActor();
    const access = actor.access;
    const scope = access?.sections[AccessSection.REPORTS]?.scope;
    if (!access || !scope || scope === DataScope.ORG) return null;
    if (scope === DataScope.TEAM) return access.teamUserIds;
    if (scope === DataScope.BRANCH) return access.branchUserIds;
    return [actor.userId];
  }

  private toPeriod(query: ReportRangeQueryRequestDto): Period {
    const period = toPeriod(query.from.slice(0, 10), query.to.slice(0, 10));
    const days = periodDays(period);
    if (!(days >= 1 && days <= REPORT_MAX_RANGE_DAYS)) {
      throw AppException.badRequest(REPORT_MESSAGES.RANGE_INVALID);
    }
    return period;
  }
}
