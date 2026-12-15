import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** Marketing add-on: campaigns, web forms, routing and scoring. */
export type CampaignChannel =
  | 'instagram'
  | 'website'
  | 'search_ads'
  | 'sms'
  | 'messenger'
  | 'outdoor'
  | 'event'
  | 'referral'
  | 'other';
export type CampaignStatus = 'draft' | 'active' | 'paused' | 'ended';

export interface Campaign {
  id: string;
  name: string;
  channel: CampaignChannel;
  status: CampaignStatus;
  startsOn: string | null;
  endsOn: string | null;
  budget: number | null;
  targetAudience: string | null;
  utmCampaign: string | null;
  notes: string | null;
  spent: number;
  leads: number;
  validLeads: number;
  customers: number;
  costPerLead: number | null;
  costPerCustomer: number | null;
  conversionRate: number | null;
  createdAt: string;
}

export interface SaveCampaignInput {
  name: string;
  channel: CampaignChannel;
  status?: CampaignStatus;
  startsOn?: string | null;
  endsOn?: string | null;
  budget?: number | null;
  targetAudience?: string | null;
  utmCampaign?: string | null;
  notes?: string | null;
}

export interface CampaignCost {
  id: string;
  amount: number;
  spentOn: string;
  note: string | null;
}

export interface Referrer {
  contactId: string;
  contactName: string | null;
  leads: number;
  customers: number;
}

export type FormFieldMode = 'hidden' | 'optional' | 'required';

export interface LeadFormFields {
  email: FormFieldMode;
  city: FormFieldMode;
  need: FormFieldMode;
}

export interface PublicLeadForm {
  title: string;
  description: string | null;
  fields: LeadFormFields;
  isMultiStep: boolean;
  /** Length of a bookable sales meeting, when the form ends with one. */
  bookingMinutes: number | null;
}

export interface LeadFormBooking {
  userIds: string[];
  title: string;
  minutes: number;
  daysAhead: number;
  dayStart: string;
  dayEnd: string;
  /** 0 is Sunday, 6 is Saturday. */
  weekdays: number[];
}

export interface LeadFormSlot {
  startsAt: string;
  endsAt: string;
}

export interface LeadForm extends PublicLeadForm {
  id: string;
  name: string;
  token: string;
  campaignId: string | null;
  source: string;
  successMessage: string | null;
  isActive: boolean;
  accepted: number;
  rejected: number;
  booking: LeadFormBooking | null;
  createdAt: string;
}

export interface SaveLeadFormInput {
  name: string;
  title: string;
  description?: string | null;
  fields: LeadFormFields;
  campaignId?: string | null;
  source?: string;
  successMessage?: string | null;
  isActive?: boolean;
  isMultiStep?: boolean;
  booking?: LeadFormBooking | null;
}

export interface SubmitLeadFormInput {
  name: string;
  phone: string;
  email?: string;
  city?: string;
  need?: string;
  utm?: Record<string, string>;
  website?: string;
  renderedAt: number;
}

export type RoutingStrategy = 'round_robin' | 'least_loaded';

export interface RoutingSettings {
  reclaimAfterHours: number | null;
  reactivateAfterDays: number | null;
}

export interface RoutingMember {
  userId: string;
  userName: string | null;
  skills: string[];
  cities: string[];
  maxActiveLeads: number | null;
  isAvailable: boolean;
  openLeads: number;
}

export interface SaveRoutingMemberInput {
  skills: string[];
  cities: string[];
  maxActiveLeads: number | null;
  isAvailable: boolean;
}

export interface RoutingRule {
  id: string;
  name: string;
  priority: number;
  sources: string[];
  campaignIds: string[];
  cities: string[];
  strategy: RoutingStrategy;
  memberUserIds: string[];
  isSkillMatched: boolean;
  isCityMatched: boolean;
  isActive: boolean;
}

export type SaveRoutingRuleInput = Omit<RoutingRule, 'id'>;

export type ScoreField =
  | 'source'
  | 'channel'
  | 'campaign'
  | 'city'
  | 'topic'
  | 'readiness'
  | 'timeframe'
  | 'quality'
  | 'has_need'
  | 'interest_count'
  | 'budget';
export type ScoreOperator = 'equals' | 'at_least' | 'is_set';

export interface ScoreRule {
  id: string;
  field: ScoreField;
  operator: ScoreOperator;
  value: string | null;
  points: number;
  isActive: boolean;
}

export type SaveScoreRuleInput = Omit<ScoreRule, 'id'>;

export const MARKETING_AREA = 'marketing';
const LEADS_AREA_KEY = 'leads';
const PAGE_LIMIT = 30;
const PICKER_LIMIT = 50;

export const useCampaignListQuery = (filter: {
  status?: CampaignStatus;
  search?: string;
  page: number;
}) =>
  useTenantQuery([MARKETING_AREA, 'campaigns', filter], () =>
    apiPage<Campaign>('/campaigns', { ...filter, limit: PAGE_LIMIT })
  );

/** Campaigns for a picker: the newest page the API allows (50). */
export const useCampaignOptionsQuery = (isEnabled = true) =>
  useTenantQuery([MARKETING_AREA, 'campaign-options', isEnabled], () =>
    isEnabled
      ? apiPage<Campaign>('/campaigns', { page: 1, limit: PICKER_LIMIT })
      : Promise.resolve(null)
  );

export const useCampaignQuery = (id: string) =>
  useTenantQuery([MARKETING_AREA, 'campaign', id], () =>
    apiGet<Campaign>(`/campaigns/${id}`)
  );

export const useCampaignCostsQuery = (id: string) =>
  useTenantQuery([MARKETING_AREA, 'costs', id], () =>
    apiGet<CampaignCost[]>(`/campaigns/${id}/costs`)
  );

export const useReferrersQuery = () =>
  useTenantQuery([MARKETING_AREA, 'referrers'], () =>
    apiGet<Referrer[]>('/campaigns/referrers')
  );

export const useLeadFormsQuery = () =>
  useTenantQuery([MARKETING_AREA, 'forms'], () =>
    apiGet<LeadForm[]>('/lead-forms')
  );

export const useRoutingSettingsQuery = () =>
  useTenantQuery([MARKETING_AREA, 'routing-settings'], () =>
    apiGet<RoutingSettings>('/lead-routing/settings')
  );

export const useRoutingMembersQuery = () =>
  useTenantQuery([MARKETING_AREA, 'routing-members'], () =>
    apiGet<RoutingMember[]>('/lead-routing/members')
  );

export const useRoutingRulesQuery = () =>
  useTenantQuery([MARKETING_AREA, 'routing-rules'], () =>
    apiGet<RoutingRule[]>('/lead-routing/rules')
  );

export const useScoreRulesQuery = () =>
  useTenantQuery([MARKETING_AREA, 'score-rules'], () =>
    apiGet<ScoreRule[]>('/lead-routing/score-rules')
  );

/** Changes here can move lead figures too, so both areas refresh. */
const useMarketingMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [MARKETING_AREA, LEADS_AREA_KEY]),
  });
};

const saveTo = <T>(path: string, id: string | undefined, body: unknown) =>
  id
    ? apiSend<T>('PUT', `${path}/${id}`, body)
    : apiSend<T>('POST', path, body);

export const useSaveCampaignMutation = () =>
  useMarketingMutation((input: SaveCampaignInput & { id?: string }) => {
    const { id, ...body } = input;
    return saveTo<Campaign>('/campaigns', id, body);
  });

export const useDeleteCampaignMutation = () =>
  useMarketingMutation((id: string) =>
    apiSend<null>('DELETE', `/campaigns/${id}`)
  );

export const useAddCampaignCostMutation = () =>
  useMarketingMutation(
    (input: {
      campaignId: string;
      amount: number;
      spentOn: string;
      note?: string;
    }) =>
      apiSend<CampaignCost>('POST', `/campaigns/${input.campaignId}/costs`, {
        amount: input.amount,
        spentOn: input.spentOn,
        note: input.note,
      })
  );

export const useDeleteCampaignCostMutation = () =>
  useMarketingMutation((input: { campaignId: string; costId: string }) =>
    apiSend<null>(
      'DELETE',
      `/campaigns/${input.campaignId}/costs/${input.costId}`
    )
  );

export const useSaveLeadFormMutation = () =>
  useMarketingMutation((input: SaveLeadFormInput & { id?: string }) => {
    const { id, ...body } = input;
    return saveTo<LeadForm>('/lead-forms', id, body);
  });

export const useRotateLeadFormMutation = () =>
  useMarketingMutation((id: string) =>
    apiSend<LeadForm>('POST', `/lead-forms/${id}/rotate-token`)
  );

export const useDeleteLeadFormMutation = () =>
  useMarketingMutation((id: string) =>
    apiSend<null>('DELETE', `/lead-forms/${id}`)
  );

export const useSaveRoutingSettingsMutation = () =>
  useMarketingMutation((input: RoutingSettings) =>
    apiSend<RoutingSettings>('PUT', '/lead-routing/settings', input)
  );

export const useSaveRoutingMemberMutation = () =>
  useMarketingMutation((input: SaveRoutingMemberInput & { userId: string }) => {
    const { userId, ...body } = input;
    return apiSend<RoutingMember>(
      'PUT',
      `/lead-routing/members/${userId}`,
      body
    );
  });

export const useDeleteRoutingMemberMutation = () =>
  useMarketingMutation((userId: string) =>
    apiSend<null>('DELETE', `/lead-routing/members/${userId}`)
  );

export const useSaveRoutingRuleMutation = () =>
  useMarketingMutation((input: SaveRoutingRuleInput & { id?: string }) => {
    const { id, ...body } = input;
    return saveTo<RoutingRule>('/lead-routing/rules', id, body);
  });

export const useDeleteRoutingRuleMutation = () =>
  useMarketingMutation((id: string) =>
    apiSend<null>('DELETE', `/lead-routing/rules/${id}`)
  );

export const useSaveScoreRuleMutation = () =>
  useMarketingMutation((input: SaveScoreRuleInput & { id?: string }) => {
    const { id, ...body } = input;
    return saveTo<ScoreRule>('/lead-routing/score-rules', id, body);
  });

export const useDeleteScoreRuleMutation = () =>
  useMarketingMutation((id: string) =>
    apiSend<null>('DELETE', `/lead-routing/score-rules/${id}`)
  );

/** The visitor page /f/{token}: no session, so not a tenant query. */
const PUBLIC_FORM_KEY = 'public-form';

export const usePublicLeadFormQuery = (token: string) =>
  useQuery({
    queryKey: [PUBLIC_FORM_KEY, token],
    queryFn: () => apiGet<PublicLeadForm>(`/public/forms/${token}`),
    retry: false,
  });

export const useSubmitLeadFormMutation = (token: string) =>
  useMutation({
    mutationFn: (input: SubmitLeadFormInput) =>
      apiSend<{ message: string }>('POST', `/public/forms/${token}`, input),
  });

/* multi-step forms and meeting booking (25.04, 25.05) */

export const useStartLeadFormMutation = (token: string) =>
  useMutation({
    mutationFn: (input: SubmitLeadFormInput) =>
      apiSend<{ draftToken: string; message: string }>(
        'POST',
        `/public/forms/${token}/drafts`,
        input
      ),
  });

export const useLeadFormStepMutation = (token: string) =>
  useMutation({
    mutationFn: (input: {
      draftToken: string;
      city?: string;
      need?: string;
    }) => {
      const { draftToken, ...body } = input;
      return apiSend<{ message: string }>(
        'PUT',
        `/public/forms/${token}/drafts/${draftToken}`,
        body
      );
    },
  });

export const useLeadFormSlotsQuery = (token: string, isEnabled: boolean) =>
  useQuery({
    queryKey: [PUBLIC_FORM_KEY, token, 'slots'],
    queryFn: () => apiGet<LeadFormSlot[]>(`/public/forms/${token}/slots`),
    enabled: isEnabled,
    retry: false,
  });

export const useBookLeadFormSlotMutation = (token: string) =>
  useMutation({
    mutationFn: (input: { draftToken: string; startsAt: string }) =>
      apiSend<{ message: string; startsAt: string; endsAt: string }>(
        'POST',
        `/public/forms/${token}/drafts/${input.draftToken}/booking`,
        { startsAt: input.startsAt }
      ),
  });

/* Multi-touch attribution (25.08) */

export type TouchKind = 'campaign' | 'referral' | 'source';
export type AttributionModel = 'first' | 'last' | 'linear' | 'position';

export interface CampaignTouch {
  id: string;
  kind: TouchKind;
  campaignId: string | null;
  campaignName: string | null;
  referrerContactId: string | null;
  referrerName: string | null;
  source: string | null;
  leadId: string | null;
  touchedAt: string;
  note: string | null;
}

export interface AddTouchInput {
  kind: TouchKind;
  campaignId?: string;
  referrerContactId?: string;
  source?: string;
  touchedAt?: string;
  note?: string;
}

export interface AttributionRow {
  kind: TouchKind;
  key: string;
  label: string;
  customers: number;
  touches: number;
  revenue: number;
}

export interface AttributionReport {
  model: AttributionModel;
  totalRevenue: number;
  unattributed: number;
  rows: AttributionRow[];
}

export const useContactTouchesQuery = (contactId: string, isEnabled: boolean) =>
  useTenantQuery([MARKETING_AREA, 'touches', contactId, isEnabled], () =>
    isEnabled
      ? apiGet<CampaignTouch[]>(`/attribution/contacts/${contactId}/touches`)
      : Promise.resolve([] as CampaignTouch[])
  );

export const useAttributionReportQuery = (filter: {
  from: string;
  to: string;
  model: AttributionModel;
}) =>
  useTenantQuery([MARKETING_AREA, 'attribution', filter], () =>
    apiGet<AttributionReport>('/attribution/report', filter)
  );

export const useAddTouchMutation = () =>
  useMarketingMutation((input: AddTouchInput & { contactId: string }) => {
    const { contactId, ...body } = input;
    return apiSend<CampaignTouch[]>(
      'POST',
      `/attribution/contacts/${contactId}/touches`,
      body
    );
  });

export const useDeleteTouchMutation = () =>
  useMarketingMutation((id: string) =>
    apiSend<null>('DELETE', `/attribution/touches/${id}`)
  );
