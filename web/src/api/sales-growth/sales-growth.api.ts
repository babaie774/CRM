import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** Marketing add-on: discount codes, commissions and the loyalty club. */
export interface LoyaltyTier {
  name: string;
  minPoints: number;
}

export interface GrowthSettings {
  approvalPercent: number | null;
  approvalAmount: number | null;
  ownerPercent: number;
  assistPercent: number;
  referrerPercent: number;
  rialsPerPoint: number | null;
  loyaltyTiers: LoyaltyTier[];
}

export type DiscountKind = 'percent' | 'amount';
export type DiscountStatus = 'active' | 'pending' | 'rejected' | 'archived';

export interface DiscountCode {
  id: string;
  code: string;
  name: string;
  kind: DiscountKind;
  value: number;
  startsOn: string | null;
  endsOn: string | null;
  maxUses: number | null;
  usedCount: number;
  minAmount: number | null;
  contactIds: string[];
  status: DiscountStatus;
  createdByUserId: string;
  createdByName: string | null;
  createdAt: string;
}

export interface CreateDiscountCodeInput {
  code: string;
  name: string;
  kind: DiscountKind;
  value: number;
  startsOn: string | null;
  endsOn: string | null;
  maxUses: number | null;
  minAmount: number | null;
  contactIds: string[];
}

export interface DiscountCheckInput {
  code: string;
  contactId: string;
  amount: number;
}

export interface DiscountCheck {
  codeId: string;
  code: string;
  discount: number;
  payable: number;
}

export type CommissionRole = 'owner' | 'assist' | 'referrer';
export type CommissionStatus = 'pending' | 'approved' | 'paid' | 'cancelled';

export interface Commission {
  id: string;
  dealId: string;
  dealTitle: string;
  role: CommissionRole;
  userId: string | null;
  userName: string | null;
  referrerName: string | null;
  percent: number;
  baseAmount: number;
  amount: number;
  status: CommissionStatus;
  paidAt: string | null;
  createdAt: string;
}

export interface AddCommissionInput {
  dealId: string;
  role: 'assist' | 'referrer';
  userId: string | null;
  referrerName: string | null;
  percent?: number;
}

export type LoyaltyReason = 'payment' | 'refund' | 'manual';

export interface LoyaltyAccount {
  contactId: string;
  isEnabled: boolean;
  points: number;
  tier: string | null;
  nextTier: LoyaltyTier | null;
  history: {
    id: string;
    points: number;
    reason: LoyaltyReason;
    note: string | null;
    createdAt: string;
  }[];
}

export interface LoyaltyLeader {
  contactId: string;
  contactName: string | null;
  points: number;
  tier: string | null;
}

const GROWTH_AREA = 'sales-growth';
const GROWTH_PAGE_LIMIT = 30;

export const useGrowthSettingsQuery = (isEnabled = true) =>
  useTenantQuery([GROWTH_AREA, 'settings', isEnabled], () =>
    isEnabled
      ? apiGet<GrowthSettings>('/sales-growth/settings')
      : Promise.resolve(null)
  );

export const useDiscountCodesQuery = (filter: {
  page: number;
  status?: DiscountStatus;
}) =>
  useTenantQuery([GROWTH_AREA, 'codes', filter], () =>
    apiPage<DiscountCode>('/discount-codes', {
      ...filter,
      limit: GROWTH_PAGE_LIMIT,
    })
  );

export const useCommissionsQuery = (filter: {
  page: number;
  status?: CommissionStatus;
}) =>
  useTenantQuery([GROWTH_AREA, 'commissions', filter], () =>
    apiPage<Commission>('/commissions', { ...filter, limit: GROWTH_PAGE_LIMIT })
  );

export const useLoyaltyAccountQuery = (contactId: string) =>
  useTenantQuery([GROWTH_AREA, 'loyalty', contactId], () =>
    contactId
      ? apiGet<LoyaltyAccount>(`/loyalty/contacts/${contactId}`)
      : Promise.resolve(null)
  );

export const useLoyaltyTopQuery = (isEnabled: boolean) =>
  useTenantQuery([GROWTH_AREA, 'loyalty-top', isEnabled], () =>
    isEnabled
      ? apiGet<LoyaltyLeader[]>('/loyalty/top')
      : Promise.resolve([] as LoyaltyLeader[])
  );

const useGrowthMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [GROWTH_AREA]),
  });
};

export const useSaveGrowthSettingsMutation = () =>
  useGrowthMutation((input: GrowthSettings) =>
    apiSend<GrowthSettings>('PUT', '/sales-growth/settings', input)
  );

export const useCreateDiscountCodeMutation = () =>
  useGrowthMutation((input: CreateDiscountCodeInput) =>
    apiSend<DiscountCode>('POST', '/discount-codes', input)
  );

export type DiscountDecision = 'approve' | 'reject' | 'archive';

export const useDecideDiscountCodeMutation = () =>
  useGrowthMutation((input: { id: string; decision: DiscountDecision }) =>
    apiSend<DiscountCode>(
      'POST',
      `/discount-codes/${input.id}/${input.decision}`
    )
  );

/** Only reads; nothing is used, so no cache refresh. */
export const useCheckDiscountMutation = () =>
  useMutation({
    mutationFn: (input: DiscountCheckInput) =>
      apiSend<DiscountCheck>('POST', '/discount-codes/check', input),
  });

export const useRedeemDiscountMutation = () =>
  useGrowthMutation((input: DiscountCheckInput) =>
    apiSend<DiscountCheck>('POST', '/discount-codes/redeem', input)
  );

export const useAddCommissionMutation = () =>
  useGrowthMutation((input: AddCommissionInput) =>
    apiSend<Commission>('POST', '/commissions', input)
  );

export const useCommissionStatusMutation = () =>
  useGrowthMutation((input: { id: string; status: CommissionStatus }) =>
    apiSend<Commission>('PUT', `/commissions/${input.id}/status`, {
      status: input.status,
    })
  );

export const useAdjustLoyaltyMutation = () =>
  useGrowthMutation(
    (input: { contactId: string; points: number; note: string }) =>
      apiSend<LoyaltyAccount>(
        'POST',
        `/loyalty/contacts/${input.contactId}/adjust`,
        { points: input.points, note: input.note }
      )
  );

/* upsell (25.07) */

export type UpsellOfferStatus = 'open' | 'accepted' | 'declined';

export interface UpsellRule {
  id: string;
  name: string;
  triggerProductId: string;
  triggerProductName: string | null;
  offerProductId: string;
  offerProductName: string | null;
  pitch: string | null;
  delayDays: number;
  isActive: boolean;
}

export interface SaveUpsellRuleInput {
  name: string;
  triggerProductId: string;
  offerProductId: string;
  pitch: string | null;
  delayDays: number;
  isActive: boolean;
}

export interface UpsellOffer {
  id: string;
  contactId: string;
  contactName: string | null;
  offerProductId: string;
  offerProductName: string | null;
  ruleName: string | null;
  pitch: string | null;
  invoiceId: string | null;
  ownerUserId: string;
  ownerName: string | null;
  need: string | null;
  status: UpsellOfferStatus;
  dueAt: string;
  closedAt: string | null;
  closeNote: string | null;
  createdAt: string;
}

export const useUpsellRulesQuery = () =>
  useTenantQuery([GROWTH_AREA, 'upsell-rules'], () =>
    apiGet<UpsellRule[]>('/upsell/rules')
  );

export const useSaveUpsellRuleMutation = () =>
  useGrowthMutation((input: SaveUpsellRuleInput & { id?: string }) => {
    const { id, ...body } = input;
    return id
      ? apiSend<UpsellRule[]>('PUT', `/upsell/rules/${id}`, body)
      : apiSend<UpsellRule[]>('POST', '/upsell/rules', body);
  });

export const useUpsellOffersQuery = (filter: {
  page: number;
  scope?: 'mine' | 'all';
  status?: UpsellOfferStatus;
  contactId?: string;
}) =>
  useTenantQuery([GROWTH_AREA, 'upsell-offers', filter], () =>
    apiPage<UpsellOffer>('/upsell/offers', {
      ...filter,
      limit: GROWTH_PAGE_LIMIT,
    })
  );

export const useCreateUpsellOfferMutation = () =>
  useGrowthMutation(
    (input: { contactId: string; offerProductId: string; need?: string }) =>
      apiSend<UpsellOffer>('POST', '/upsell/offers', input)
  );

export const useCloseUpsellOfferMutation = () =>
  useGrowthMutation(
    (input: { id: string; status: 'accepted' | 'declined'; note?: string }) =>
      apiSend<UpsellOffer>('POST', `/upsell/offers/${input.id}/close`, {
        status: input.status,
        note: input.note,
      })
  );
