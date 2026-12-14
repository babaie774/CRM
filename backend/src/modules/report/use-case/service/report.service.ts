import { TENANT_WIDE_ROLES } from '@modules/base/auth/domain/constant';
import { PackageKey } from '@modules/base/auth/domain/enum';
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
    private readonly context: RequestContextService
  ) {}

  async sales(
    query: ReportRangeQueryRequestDto
  ): Promise<SalesReportResponseDto> {
    const period = this.toPeriod(query);
    const before = previousPeriod(period);
    const [current, previous] = await Promise.all([
      this.reports.salesFigures(period),
      this.reports.salesFigures(before),
    ]);
    const sales = compare<SalesFigures>(current, previous);
    const deals = await this.dealFigures(period, before);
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
    const filter = this.callFilter(query);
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
    before: Period
  ): Promise<Record<keyof DealFigures, ReportFigureResponseDto> | null> {
    if (!this.context.getActor().packages.includes(PackageKey.MARKETING)) {
      return null;
    }
    const [current, previous] = await Promise.all([
      this.reports.dealFigures(period),
      this.reports.dealFigures(before),
    ]);
    return compare<DealFigures>(current, previous);
  }

  /** AGENT users always get their own calls only. */
  private callFilter(query: CallReportQueryRequestDto): CallFilter {
    const actor = this.context.getActor();
    return TENANT_WIDE_ROLES.includes(actor.role)
      ? { ownerUserId: query.ownerUserId }
      : { ownerUserId: actor.userId };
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
