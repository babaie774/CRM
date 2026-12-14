'use client';

import { useState } from 'react';

import {
  useAddTouchMutation,
  useAttributionReportQuery,
  useCampaignOptionsQuery,
  useContactTouchesQuery,
  useDeleteTouchMutation,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';
import { daysAgoInputDate, todayInputDate } from '@/shared/utils/format';

import type { AttributionModel } from './types';

const DEFAULT_DAYS = 90;

export function useAttributionPage() {
  const [from, setFrom] = useState(daysAgoInputDate(DEFAULT_DAYS));
  const [to, setTo] = useState(todayInputDate());
  const [model, setModel] = useState<AttributionModel>('linear');
  const report = useAttributionReportQuery({ from, to, model });
  return {
    from,
    setFrom,
    to,
    setTo,
    model,
    setModel,
    report: report.data ?? null,
    isLoading: report.isPending,
    error: report.error?.message,
  };
}

/** The touches of one contact, shown only with the marketing package. */
export function useContactTouches(contactId: string) {
  const session = useSession();
  const isOn = session.hasPackage('marketing');
  const touches = useContactTouchesQuery(contactId, isOn);
  const campaigns = useCampaignOptionsQuery(isOn && session.isManager);
  return {
    isOn,
    touches: touches.data ?? [],
    isLoading: touches.isPending,
    campaignOptions: (campaigns.data?.items ?? []).map(campaign => ({
      value: campaign.id,
      label: campaign.name,
    })),
    add: mutationState(useAddTouchMutation()),
    remove: mutationState(useDeleteTouchMutation()),
  };
}
