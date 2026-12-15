import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type AutomationRunStatus =
  'queued' | 'running' | 'succeeded' | 'failed' | 'skipped';

export type AutomationSkipReason =
  'loop' | 'too_deep' | 'cancelled' | 'no_handler';

export interface AutomationRun {
  id: string;
  handler: string;
  status: AutomationRunStatus;
  trigger: string;
  recordType: string | null;
  recordId: string | null;
  payload: Record<string, unknown>;
  result: Record<string, unknown> | null;
  error: string | null;
  skipReason: AutomationSkipReason | null;
  attempts: number;
  maxAttempts: number;
  depth: number;
  chainId: string;
  parentRunId: string | null;
  runAfter: string;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
}

export type AutomationSummary = Record<AutomationRunStatus, number>;

export interface AutomationRunFilter {
  status?: AutomationRunStatus;
  page: number;
}

export const AUTOMATION_AREA = 'automation';
const PAGE_LIMIT = 20;

export const useAutomationRunsQuery = (filter: AutomationRunFilter) =>
  useTenantQuery([AUTOMATION_AREA, 'runs', filter], () =>
    apiPage<AutomationRun>('/automation/runs', {
      ...filter,
      limit: PAGE_LIMIT,
    })
  );

export const useAutomationSummaryQuery = () =>
  useTenantQuery([AUTOMATION_AREA, 'summary'], () =>
    apiGet<AutomationSummary>('/automation/runs/summary')
  );

export type AutomationRunAction = 'retry' | 'cancel';

export const useAutomationRunActionMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; action: AutomationRunAction }) =>
      apiSend<AutomationRun>(
        'POST',
        `/automation/runs/${input.id}/${input.action}`
      ),
    onSuccess: () => invalidateAreas(client, [AUTOMATION_AREA]),
  });
};
