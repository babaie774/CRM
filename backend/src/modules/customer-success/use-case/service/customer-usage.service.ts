import { AppException } from '@modules/base/error-monitoring/domain/exception';
import { RequestContextService } from '@modules/base/request-context/use-case/service';
import {
  SETUP_INSTALL_PORT,
  SetupInstallPort,
} from '@modules/setup-template/use-case/port';
import {
  TENANT_LOOKUP_PORT,
  TenantLookupPort,
} from '@modules/tenant/use-case/port';

import { Inject, Injectable } from '@nestjs/common';

import {
  CUSTOMER_SUCCESS_MESSAGES as M,
  HEALTH_POINTS,
  PERCENT,
  USAGE_SECTION_DAYS,
  USAGE_SECTIONS_BY_PACKAGE,
  USAGE_WEEKS,
  WEEK_DAYS,
} from '../../domain/constant';
import {
  SUCCESS_REPOSITORY_TOKEN,
  SuccessRepositoryPort,
  USAGE_REPOSITORY_TOKEN,
  UsageRepositoryPort,
} from '../../domain/interface';
import { CustomerUsageResponseDto } from '../dto';

const DAY_MS = 86_400_000;
const ISO_DAY_LENGTH = 10;

const dayOffset = (days: number): string =>
  new Date(Date.now() - days * DAY_MS).toISOString().slice(0, ISO_DAY_LENGTH);

interface HealthInput {
  activeUsers: number;
  previousActiveUsers: number;
  userCount: number;
  usedSections: number;
  knownSections: number;
  setupPercent: number;
}

/** 0–100 from how many use it, the weekly trend, breadth and setup (29.05). */
export const healthScore = (input: HealthInput): number => {
  const share = Math.min(1, input.activeUsers / Math.max(1, input.userCount));
  const trend =
    input.previousActiveUsers === 0
      ? Number(input.activeUsers > 0)
      : Math.min(1, input.activeUsers / input.previousActiveUsers);
  const breadth = Math.min(
    1,
    input.usedSections / Math.max(1, input.knownSections)
  );
  return Math.round(
    share * HEALTH_POINTS.activeShare +
      trend * HEALTH_POINTS.trend +
      breadth * HEALTH_POINTS.breadth +
      (input.setupPercent / PERCENT) * HEALTH_POINTS.setup
  );
};

/** Real use of one customer for the vendor (29.05). */
@Injectable()
export class CustomerUsageService {
  constructor(
    @Inject(USAGE_REPOSITORY_TOKEN) private readonly usage: UsageRepositoryPort,
    @Inject(SUCCESS_REPOSITORY_TOKEN)
    private readonly success: SuccessRepositoryPort,
    @Inject(TENANT_LOOKUP_PORT) private readonly tenants: TenantLookupPort,
    @Inject(SETUP_INSTALL_PORT) private readonly setup: SetupInstallPort,
    private readonly context: RequestContextService
  ) {}

  async forCustomer(tenantId: string): Promise<CustomerUsageResponseDto> {
    const tenant = await this.tenants.findAccessById(tenantId);
    if (!tenant) throw AppException.notFound(M.CUSTOMER_NOT_FOUND);
    const [active, previous, userCount, weeks, sections, owner, setupPercent] =
      await Promise.all([
        this.usage.activeUsers(
          tenantId,
          dayOffset(WEEK_DAYS - 1),
          dayOffset(0)
        ),
        this.usage.activeUsers(
          tenantId,
          dayOffset(WEEK_DAYS * 2 - 1),
          dayOffset(WEEK_DAYS)
        ),
        this.usage.activeUserCount(tenantId),
        this.usage.weeks(tenantId, USAGE_WEEKS),
        this.usage.sections(tenantId, USAGE_SECTION_DAYS),
        this.success.findOwner(tenantId),
        this.context.runAsTenantSystem(tenantId, () =>
          this.setup.startPercent()
        ),
      ]);
    const known = tenant.packages.flatMap(
      key => USAGE_SECTIONS_BY_PACKAGE[key] ?? []
    );
    const used = new Set(sections.map(row => row.section));
    return {
      weeklyActiveUsers: active,
      previousWeeklyActiveUsers: previous,
      userCount,
      weeks,
      sections,
      unusedSections: known.filter(section => !used.has(section)),
      setupPercent,
      healthScore: healthScore({
        activeUsers: active,
        previousActiveUsers: previous,
        userCount,
        usedSections: known.filter(section => used.has(section)).length,
        knownSections: known.length,
        setupPercent,
      }),
      successOwnerId: owner,
    };
  }
}
