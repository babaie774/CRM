import type { IndustryKey } from '../setup/setup.api';
import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query';

import { PROFILE_QUERY_KEY, useProfileQuery } from '../auth/auth.api';
import type { PackageKey, Profile } from '../auth/auth.api';
import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** Vendor admin panel and subscriptions (section 29, 16.02, 16.12). */
export type SubscriptionStatus =
  'trial' | 'active' | 'past_due' | 'suspended' | 'cancelled';
export type BillingPeriod = 'monthly' | 'yearly';
export type SubscriptionInvoiceStatus = 'open' | 'paid' | 'void';
export type ChurnRisk = 'low' | 'medium' | 'high';
export type OnboardingStep =
  | 'owner_logged_in'
  | 'team_invited'
  | 'contacts_added'
  | 'task_created'
  | 'sms_template'
  | 'first_invoice'
  | 'setup_installed';
export type SupportAccessStatus =
  'pending' | 'approved' | 'denied' | 'revoked' | 'expired';

export interface SubscriptionPlan {
  id: string;
  code: string;
  name: string;
  description: string | null;
  packages: PackageKey[];
  maxUsers: number;
  maxStorageMb: number;
  maxSmsPerMonth: number;
  monthlyPrice: number;
  yearlyPrice: number;
  trialDays: number;
  isActive: boolean;
}

export type SavePlanInput = Omit<SubscriptionPlan, 'id'>;

export interface TenantSubscription {
  id: string;
  planId: string;
  planName: string | null;
  status: SubscriptionStatus;
  period: BillingPeriod;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  accessEndsAt: string | null;
  isAutoRenew: boolean;
  graceDays: number;
}

export interface SubscriptionInvoice {
  id: string;
  number: string;
  planName: string;
  period: BillingPeriod;
  amount: number;
  status: SubscriptionInvoiceStatus;
  dueAt: string;
  periodStart: string | null;
  periodEnd: string | null;
  method: 'online' | 'manual' | null;
  paidAt: string | null;
  gatewayRef: string | null;
  note: string | null;
  payToken: string;
  createdAt: string;
}

export interface TenantUsage {
  activeUsers: number;
  maxUsers: number;
  storageMb: number;
  maxStorageMb: number;
  smsThisMonth: number;
  maxSmsPerMonth: number;
  lastLoginAt: string | null;
}

export interface OnboardingItem {
  step: OnboardingStep;
  isDone: boolean;
}

export interface CustomerListItem {
  tenantId: string;
  name: string;
  slug: string;
  tenantStatus: string;
  contactPhone: string | null;
  createdAt: string;
  subscriptionStatus: SubscriptionStatus | null;
  planName: string | null;
  endsAt: string | null;
  openInvoices: number;
  risk: ChurnRisk;
  usage: TenantUsage;
}

export interface CustomerDetail extends CustomerListItem {
  subscription: TenantSubscription | null;
  invoices: SubscriptionInvoice[];
  onboarding: OnboardingItem[];
}

export interface SubscriptionOverview {
  subscription: TenantSubscription | null;
  usage: TenantUsage;
  invoices: SubscriptionInvoice[];
  onboarding: OnboardingItem[];
  plans: SubscriptionPlan[];
  isOnlinePaymentReady: boolean;
}

export interface CreateCustomerInput {
  name: string;
  slug: string;
  contactPhone: string;
  planId: string;
  trialDays?: number;
  ownerFullName: string;
  ownerPhone: string;
  ownerPassword: string;
  /** A ready-made setup to install for the new customer (11.13). */
  industry?: IndustryKey;
  withSamples?: boolean;
}

export interface UpdateSubscriptionInput {
  planId?: string;
  period?: BillingPeriod;
  status?: 'active' | 'suspended' | 'cancelled';
  currentPeriodEnd?: string;
  graceDays?: number;
  isAutoRenew?: boolean;
}

export interface CustomerFilter {
  search: string;
  status: SubscriptionStatus | '';
  risk: ChurnRisk | '';
  page: number;
}

export interface SupportAccess {
  id: string;
  tenantId: string;
  tenantName: string | null;
  staffId: string;
  staffName: string | null;
  reason: string;
  hours: number;
  status: SupportAccessStatus;
  decidedAt: string | null;
  expiresAt: string | null;
  lastEnteredAt: string | null;
  entryCount: number;
  createdAt: string;
}

export interface PublicInvoice {
  number: string;
  businessName: string;
  planName: string;
  period: BillingPeriod;
  amount: number;
  status: SubscriptionInvoiceStatus;
  dueAt: string;
  gatewayRef: string | null;
  isOnlinePaymentReady: boolean;
}

const VENDOR_AREA = 'vendor';
const SUBSCRIPTION_AREA = 'subscription';
const SUPPORT_AREA = 'support-access';
const PAGE_LIMIT = 20;

/**
 * Platform staff have no tenant: their cache key starts with 'platform'
 * and the staff id, so nothing of a tenant session is reused.
 */
const usePlatformQuery = <T>(key: QueryKey, fetcher: () => Promise<T>) => {
  const profile = useProfileQuery();
  const isStaff = Boolean(profile.data?.isPlatformStaff);
  return useQuery({
    queryKey: ['platform', profile.data?.userId ?? null, VENDOR_AREA, ...key],
    queryFn: fetcher,
    enabled: isStaff,
  });
};

const usePlatformMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () =>
      client.invalidateQueries({
        predicate: query => query.queryKey[0] === 'platform',
      }),
  });
};

export const useVendorPlansQuery = () =>
  usePlatformQuery(['plans'], () =>
    apiGet<SubscriptionPlan[]>('/vendor/plans')
  );

export const useCustomersQuery = (filter: CustomerFilter) =>
  usePlatformQuery(['customers', filter], () =>
    apiPage<CustomerListItem>('/vendor/customers', {
      search: filter.search || undefined,
      status: filter.status || undefined,
      risk: filter.risk || undefined,
      page: filter.page,
      limit: PAGE_LIMIT,
    })
  );

export const useCustomerQuery = (tenantId: string) =>
  usePlatformQuery(['customer', tenantId], () =>
    apiGet<CustomerDetail>(`/vendor/customers/${tenantId}`)
  );

export const useStaffSupportAccessQuery = (page: number) =>
  usePlatformQuery(['support', page], () =>
    apiPage<SupportAccess>('/support-access/staff', {
      page,
      limit: PAGE_LIMIT,
    })
  );

export const useSavePlanMutation = () =>
  usePlatformMutation((input: SavePlanInput & { id?: string }) => {
    const { id, ...body } = input;
    return id
      ? apiSend<SubscriptionPlan>('PATCH', `/vendor/plans/${id}`, body)
      : apiSend<SubscriptionPlan>('POST', '/vendor/plans', body);
  });

export const useCreateCustomerMutation = () =>
  usePlatformMutation((input: CreateCustomerInput) =>
    apiSend<CustomerDetail>('POST', '/vendor/customers', input)
  );

export const useUpdateSubscriptionMutation = () =>
  usePlatformMutation(
    (input: { tenantId: string; changes: UpdateSubscriptionInput }) =>
      apiSend<CustomerDetail>(
        'PATCH',
        `/vendor/customers/${input.tenantId}/subscription`,
        input.changes
      )
  );

export const useIssueCustomerInvoiceMutation = () =>
  usePlatformMutation(
    (input: { tenantId: string; planId: string; period: BillingPeriod }) =>
      apiSend<SubscriptionInvoice>(
        'POST',
        `/vendor/customers/${input.tenantId}/invoices`,
        { planId: input.planId, period: input.period }
      )
  );

export const useSettleInvoiceMutation = () =>
  usePlatformMutation((input: { id: string; note: string }) =>
    apiSend<SubscriptionInvoice>('POST', `/vendor/invoices/${input.id}/paid`, {
      note: input.note,
    })
  );

export const useVoidInvoiceMutation = () =>
  usePlatformMutation((id: string) =>
    apiSend<SubscriptionInvoice>('POST', `/vendor/invoices/${id}/void`)
  );

export const useRequestSupportAccessMutation = () =>
  usePlatformMutation(
    (input: { tenantId: string; reason: string; hours: number }) =>
      apiSend<SupportAccess>('POST', '/support-access/staff', input)
  );

/** Entering swaps the session cookies: the whole cache starts over. */
export const useEnterSupportAccessMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiSend<Profile>('POST', `/support-access/staff/${id}/enter`),
    onSuccess: profile => {
      client.clear();
      client.setQueryData(PROFILE_QUERY_KEY, profile);
    },
  });
};

export const useSubscriptionQuery = () =>
  useTenantQuery([SUBSCRIPTION_AREA], () =>
    apiGet<SubscriptionOverview>('/subscription')
  );

export const useTenantSupportAccessQuery = (page: number) =>
  useTenantQuery([SUPPORT_AREA, page], () =>
    apiPage<SupportAccess>('/support-access', { page, limit: PAGE_LIMIT })
  );

const useTenantMutation = <TInput, TResult>(
  areas: string[],
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, areas),
  });
};

export const useRequestPlanInvoiceMutation = () =>
  useTenantMutation(
    [SUBSCRIPTION_AREA],
    (input: { planId: string; period: BillingPeriod }) =>
      apiSend<SubscriptionInvoice>('POST', '/subscription/invoices', input)
  );

export const useAutoRenewMutation = () =>
  useTenantMutation([SUBSCRIPTION_AREA], (isAutoRenew: boolean) =>
    apiSend<TenantSubscription>('PATCH', '/subscription', { isAutoRenew })
  );

export const useDecideSupportAccessMutation = () =>
  useTenantMutation(
    [SUPPORT_AREA],
    (input: { id: string; decision: 'approve' | 'deny' | 'revoke' }) =>
      apiSend<SupportAccess>(
        'POST',
        `/support-access/${input.id}/${input.decision}`
      )
  );

/** The pay page needs no login: the token in the link is the secret. */
export const usePublicInvoiceQuery = (token: string) =>
  useQuery({
    queryKey: ['public-invoice', token],
    queryFn: () => apiGet<PublicInvoice>(`/public/billing/invoices/${token}`),
    retry: false,
  });

export const useStartPaymentMutation = () =>
  useMutation({
    mutationFn: (token: string) =>
      apiSend<{ redirectUrl: string }>(
        'POST',
        `/public/billing/invoices/${token}/start`
      ),
  });

export const useVerifyPaymentMutation = () =>
  useMutation({
    mutationFn: (input: { token: string; authority: string; status: string }) =>
      apiSend<PublicInvoice>(
        'POST',
        `/public/billing/invoices/${input.token}/verify`,
        { authority: input.authority, status: input.status }
      ),
  });
