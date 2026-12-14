import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type IndustryKey = 'clinic' | 'school' | 'call_center';
export type StartStepKey =
  | 'setup'
  | 'users'
  | 'contacts'
  | 'sms'
  | 'first_sale';

export interface SetupInstall {
  id: string;
  industry: IndustryKey;
  withSamples: boolean;
  counts: Record<string, number>;
  failed: string[];
  sampleCount: number;
  samplesRemovedAt: string | null;
  createdAt: string;
}

export interface SetupIndustry {
  industry: IndustryKey;
  parts: string[];
  install: SetupInstall | null;
}

export interface StartStep {
  step: StartStepKey;
  isDone: boolean;
  count: number;
}

export interface StartProgress {
  steps: StartStep[];
  percent: number;
}

const SETUP_AREA = 'setup';
/** Installing a setup adds records almost everywhere. */
const SETUP_TOUCHES = [
  SETUP_AREA,
  'contacts',
  'deals',
  'custom-fields',
  'messages',
  'clinic',
  'leads',
  'marketing',
  'extensibility',
  'service-delivery',
  'call-bank',
  'trash',
];

export const useSetupIndustriesQuery = (isEnabled = true) =>
  useTenantQuery(
    [SETUP_AREA, 'industries'],
    () => apiGet<SetupIndustry[]>('/setup/industries'),
    { isEnabled }
  );

export const useStartProgressQuery = () =>
  useTenantQuery([SETUP_AREA, 'start'], () =>
    apiGet<StartProgress>('/setup/start')
  );

export const useDismissedGuidesQuery = () =>
  useTenantQuery([SETUP_AREA, 'guides'], () =>
    apiGet<string[]>('/setup/guides')
  );

const useSetupMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>,
  areas: string[] = SETUP_TOUCHES
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, areas),
  });
};

export const useInstallSetupMutation = () =>
  useSetupMutation((input: { industry: IndustryKey; withSamples: boolean }) =>
    apiSend<SetupInstall>('POST', '/setup/installs', input)
  );

export const useRemoveSamplesMutation = () =>
  useSetupMutation(() =>
    apiSend<{ removed: number }>('DELETE', '/setup/samples')
  );

export const useDismissGuideMutation = () =>
  useSetupMutation(
    (key: string) =>
      apiSend<null>('POST', '/setup/guides/dismissed', { key }),
    [SETUP_AREA]
  );

export const useResetGuidesMutation = () =>
  useSetupMutation(
    () => apiSend<null>('DELETE', '/setup/guides/dismissed'),
    [SETUP_AREA]
  );
