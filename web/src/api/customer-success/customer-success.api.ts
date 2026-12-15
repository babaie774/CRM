import { apiGet, apiPage, apiSend } from '../http/request';
import {
  usePlatformMutation,
  usePlatformQuery,
} from '../shared/platform-query';

export interface SectionUse {
  section: string;
  requests: number;
  users: number;
}

export interface CustomerUsage {
  weeklyActiveUsers: number;
  previousWeeklyActiveUsers: number;
  userCount: number;
  weeks: { weekStart: string; activeUsers: number }[];
  sections: SectionUse[];
  unusedSections: string[];
  setupPercent: number;
  healthScore: number;
  successOwnerId: string | null;
}

export type FollowUpReason = 'usage_drop' | 'inactive';
export type FollowUpStatus = 'open' | 'done';

export interface SuccessFollowUp {
  id: string;
  tenantId: string;
  tenantName: string | null;
  reason: FollowUpReason;
  activeUsers: number;
  previousActiveUsers: number;
  ownerUserId: string | null;
  status: FollowUpStatus;
  createdAt: string;
  doneAt: string | null;
}

export interface StaffMember {
  id: string;
  fullName: string;
}

const PAGE_LIMIT = 20;

/** Real use of one business for the vendor (29.05). */
export const useCustomerUsageQuery = (tenantId: string) =>
  usePlatformQuery(['usage', tenantId], () =>
    apiGet<CustomerUsage>(`/vendor/customers/${tenantId}/usage`)
  );

export const useStaffQuery = () =>
  usePlatformQuery(['staff'], () => apiGet<StaffMember[]>('/vendor/staff'));

export const useSetSuccessOwnerMutation = () =>
  usePlatformMutation((input: { tenantId: string; userId: string | null }) =>
    apiSend<CustomerUsage>(
      'PUT',
      `/vendor/customers/${input.tenantId}/success-owner`,
      { userId: input.userId }
    )
  );

export const useFollowUpsQuery = (filter: {
  status: FollowUpStatus | '';
  page: number;
}) =>
  usePlatformQuery(['follow-ups', filter], () =>
    apiPage<SuccessFollowUp>('/vendor/follow-ups', {
      status: filter.status || undefined,
      page: filter.page,
      limit: PAGE_LIMIT,
    })
  );

export const useFollowUpDoneMutation = () =>
  usePlatformMutation((id: string) =>
    apiSend<SuccessFollowUp>('POST', `/vendor/follow-ups/${id}/done`)
  );
