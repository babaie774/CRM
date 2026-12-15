import { Page, PageRequest } from '@modules/base/repository/domain/interface';

import { SuccessFollowUp } from '../entity';
import { FollowUpStatus } from '../enum';

export interface UsageHit {
  tenantId: string;
  day: string;
  userId: string;
  section: string;
  requests: number;
}

export interface SectionUse {
  section: string;
  requests: number;
  users: number;
}

export interface WeekUse {
  weekStart: string;
  activeUsers: number;
}

export interface TenantActivity {
  tenantId: string;
  activeUsers: number;
  previousActiveUsers: number;
  lastActiveDay: string | null;
}

/** Usage rows of every business; vendor routes and the daily job only. */
export interface UsageRepositoryPort {
  addHits(hits: UsageHit[]): Promise<void>;
  activeUsers(
    tenantId: string,
    fromDay: string,
    toDay: string
  ): Promise<number>;
  weeks(tenantId: string, weeks: number): Promise<WeekUse[]>;
  sections(tenantId: string, days: number): Promise<SectionUse[]>;
  activeUserCount(tenantId: string): Promise<number>;
  /** Live cloud businesses older than a week, with this and last week's users. */
  activity(): Promise<TenantActivity[]>;
  staff(): Promise<{ id: string; fullName: string }[]>;
}
export const USAGE_REPOSITORY_TOKEN = Symbol('USAGE_REPOSITORY_TOKEN');

/** Follow-ups and owners (platform tables, vendor only). */
export interface SuccessRepositoryPort {
  findOwner(tenantId: string): Promise<string | null>;
  saveOwner(tenantId: string, ownerUserId: string | null): Promise<void>;
  findFollowUps(
    status: FollowUpStatus | undefined,
    page: PageRequest
  ): Promise<Page<SuccessFollowUp>>;
  findFollowUp(id: string): Promise<SuccessFollowUp | null>;
  hasOpenFollowUp(tenantId: string): Promise<boolean>;
  saveFollowUp(values: Partial<SuccessFollowUp>): Promise<SuccessFollowUp>;
}
export const SUCCESS_REPOSITORY_TOKEN = Symbol('SUCCESS_REPOSITORY_TOKEN');
