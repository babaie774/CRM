import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** Call center (section 06): calls from the phone system, dialing, results. */
export type CallDirection = 'inbound' | 'outbound';
export type CallStatus =
  'dialing' | 'ringing' | 'answered' | 'ended' | 'missed' | 'failed';
export type CallOutcome =
  'no_answer' | 'wrong_number' | 'consulted' | 'needs_follow_up' | 'purchase';

export interface Call {
  id: string;
  direction: CallDirection;
  status: CallStatus;
  fromNumber: string;
  toNumber: string;
  customerNumber: string;
  extension: string | null;
  userId: string | null;
  userName: string | null;
  contactId: string | null;
  contactName: string | null;
  leadId: string | null;
  startedAt: string;
  answeredAt: string | null;
  endedAt: string | null;
  waitSeconds: number | null;
  talkSeconds: number | null;
  hasRecording: boolean;
  recordingPurgedAt: string | null;
  outcome: CallOutcome | null;
  note: string | null;
  resultAt: string | null;
  followUpTaskId: string | null;
  transferredFromUserId: string | null;
}

export interface CallFilter {
  page: number;
  direction?: CallDirection;
  status?: CallStatus;
  outcome?: CallOutcome;
  contactId?: string;
  needsResult?: boolean;
}

export interface CallStatsRow {
  userId: string | null;
  userName: string | null;
  total: number;
  inbound: number;
  outbound: number;
  answered: number;
  missed: number;
  avgWaitSeconds: number | null;
  avgTalkSeconds: number | null;
  talkSeconds: number;
}

export interface CallExtension {
  userId: string;
  extension: string;
}

export interface CallCenterSettings {
  webhookToken: string;
  dialerUrl: string | null;
  hasDialerToken: boolean;
  extensions: CallExtension[];
  missedFollowUpHours: number;
  collisionMinutes: number;
  isRecordingEnabled: boolean;
  recordingRetentionDays: number | null;
  recordingNotice: string | null;
}

export type SaveCallCenterSettingsInput = Omit<
  CallCenterSettings,
  'webhookToken' | 'hasDialerToken'
> & { dialerToken?: string | null };

export interface CallResultInput {
  outcome: CallOutcome;
  note?: string;
  nextActionAt?: string;
  nextActionUserId?: string;
}

const CALLS_AREA = 'calls';
const CALL_PAGE_LIMIT = 30;
const LIVE_POLL_MS = 5_000;

export const useCallsQuery = (filter: CallFilter) =>
  useTenantQuery([CALLS_AREA, 'list', filter], () =>
    apiPage<Call>('/calls', { ...filter, limit: CALL_PAGE_LIMIT })
  );

/** Polled for the incoming-call banner (06.04). */
export const useLiveCallsQuery = () =>
  useTenantQuery([CALLS_AREA, 'live'], () => apiGet<Call[]>('/calls/live'), {
    refetchInterval: LIVE_POLL_MS,
  });

export const useCallStatsQuery = (
  range: { from: string; to: string },
  isEnabled: boolean
) =>
  useTenantQuery([CALLS_AREA, 'stats', range, isEnabled], () =>
    isEnabled
      ? apiGet<CallStatsRow[]>('/calls/stats', range)
      : Promise.resolve([] as CallStatsRow[])
  );

export const useCallSettingsQuery = () =>
  useTenantQuery([CALLS_AREA, 'settings'], () =>
    apiGet<CallCenterSettings>('/call-center/settings')
  );

const useCallMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [CALLS_AREA]),
  });
};

export const useSaveCallSettingsMutation = () =>
  useCallMutation((input: SaveCallCenterSettingsInput) =>
    apiSend<CallCenterSettings>('PUT', '/call-center/settings', input)
  );

export const useRotateCallTokenMutation = () =>
  useCallMutation(() =>
    apiSend<CallCenterSettings>('POST', '/call-center/settings/rotate-token')
  );

export const useDialMutation = () =>
  useCallMutation((input: { number?: string; contactId?: string }) =>
    apiSend<Call>('POST', '/calls/dial', input)
  );

export const useCallResultMutation = () =>
  useCallMutation((input: CallResultInput & { id: string }) => {
    const { id, ...body } = input;
    return apiSend<Call>('PUT', `/calls/${id}/result`, body);
  });

export const useTransferCallMutation = () =>
  useCallMutation((input: { id: string; userId: string; note?: string }) =>
    apiSend<Call>('POST', `/calls/${input.id}/transfer`, {
      userId: input.userId,
      note: input.note,
    })
  );

export const useCallLeadMutation = () =>
  useCallMutation((id: string) =>
    apiSend<{ leadId: string }>('POST', `/calls/${id}/lead`)
  );

/** Asks for the link only when someone opens it (06.15). */
export const useCallRecordingMutation = () =>
  useMutation({
    mutationFn: (id: string) =>
      apiGet<{ url: string }>(`/calls/${id}/recording`),
  });
