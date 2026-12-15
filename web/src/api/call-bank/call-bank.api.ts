import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** Call center data bank (section 27, marketing add-on). */
export type CallListKind = 'raw' | 'warm' | 'customer';
export type BankRecordStatus =
  'pool' | 'active' | 'called' | 'closed' | 'sales' | 'dnc';

export interface CallListField {
  key: string;
  label: string;
  isRequired: boolean;
}

export interface CallOutcomeCode {
  key: string;
  label: string;
  isClosing: boolean;
  isToSales: boolean;
  isDoNotContact: boolean;
  retryInHours: number | null;
  taskInDays: number | null;
}

export interface CallList {
  id: string;
  name: string;
  kind: CallListKind;
  fields: CallListField[];
  codes: CallOutcomeCode[];
  lockMinutes: number;
  round: number;
  isAssignToCaller: boolean;
  isArchived: boolean;
  createdAt: string;
}

export interface SaveCallListInput {
  name: string;
  kind: CallListKind;
  fields: CallListField[];
  codes?: CallOutcomeCode[];
  lockMinutes: number;
  isAssignToCaller: boolean;
  isArchived?: boolean;
}

export interface CallListStats {
  pool: number;
  active: number;
  called: number;
  closed: number;
  sales: number;
  dnc: number;
  notCalled: number;
  everCalled: number;
  total: number;
}

export interface BankRecord {
  id: string;
  listId: string;
  phone: string;
  name: string | null;
  parentPhone: string | null;
  city: string | null;
  data: Record<string, string>;
  status: BankRecordStatus;
  round: number;
  attempts: number;
  lastCode: string | null;
  lastCalledAt: string | null;
  nextCallAt: string | null;
  lockedByName: string | null;
  lockedUntil: string | null;
  leadId: string | null;
  createdAt: string;
}

export interface CallAttempt {
  code: string;
  codeLabel: string;
  note: string | null;
  userName: string | null;
  round: number;
  at: string;
}

export interface BankRecordDetail {
  record: BankRecord;
  list: CallList;
  attempts: CallAttempt[];
  isMine: boolean;
}

export interface ImportRowInput {
  phone: string;
  name?: string | null;
  parentPhone?: string | null;
  city?: string | null;
  data?: Record<string, string>;
}

export interface ImportResult {
  inserted: number;
  duplicates: number;
  invalid: number;
  blocked: number;
}

export interface SaveCallResultInput {
  code: string;
  note?: string;
  data?: Record<string, string>;
  name?: string;
}

export interface CallResultOutcome {
  record: BankRecord;
  leadId: string | null;
  taskId: string | null;
}

export interface HandoverResult {
  leads: number;
  tasks: number;
  locks: number;
}

export interface DncEntry {
  phone: string;
  reason: string;
  createdAt: string;
}

export interface BankRecordFilter {
  page: number;
  status?: BankRecordStatus;
  search?: string;
}

const CALL_BANK_AREA = 'call-bank';
const RECORD_PAGE_LIMIT = 30;
const LISTS = '/call-bank/lists';

export const useCallListsQuery = (isArchivedToo = false) =>
  useTenantQuery([CALL_BANK_AREA, 'lists', isArchivedToo], () =>
    apiGet<CallList[]>(LISTS, { isArchivedToo })
  );

export const useCallListQuery = (id: string) =>
  useTenantQuery([CALL_BANK_AREA, 'list', id], () =>
    apiGet<CallList>(`${LISTS}/${id}`)
  );

export const useCallListStatsQuery = (id: string) =>
  useTenantQuery([CALL_BANK_AREA, 'stats', id], () =>
    apiGet<CallListStats>(`${LISTS}/${id}/stats`)
  );

export const useBankRecordsQuery = (id: string, filter: BankRecordFilter) =>
  useTenantQuery([CALL_BANK_AREA, 'records', id, filter], () =>
    apiPage<BankRecord>(`${LISTS}/${id}/records`, {
      ...filter,
      limit: RECORD_PAGE_LIMIT,
    })
  );

export const useBankRecordQuery = (id: string | null) =>
  useTenantQuery(
    [CALL_BANK_AREA, 'record', id],
    () => apiGet<BankRecordDetail>(`/call-bank/records/${id}`),
    { isEnabled: Boolean(id) }
  );

export const useDncQuery = () =>
  useTenantQuery([CALL_BANK_AREA, 'dnc'], () =>
    apiGet<DncEntry[]>('/call-bank/dnc')
  );

const useCallBankMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [CALL_BANK_AREA]),
  });
};

export const useSaveCallListMutation = () =>
  useCallBankMutation((input: SaveCallListInput & { id?: string }) => {
    const { id, ...body } = input;
    return id
      ? apiSend<CallList>('PUT', `${LISTS}/${id}`, body)
      : apiSend<CallList>('POST', LISTS, body);
  });

/** One chunk of an import; the panel sends a big file in several calls (27.03). */
export const useImportRowsMutation = () =>
  useCallBankMutation((input: { id: string; rows: ImportRowInput[] }) =>
    apiSend<ImportResult>('POST', `${LISTS}/${input.id}/import`, {
      rows: input.rows,
    })
  );

export const useActivateRowsMutation = () =>
  useCallBankMutation((input: { id: string; count: number }) =>
    apiSend<{ total: number }>('POST', `${LISTS}/${input.id}/activate`, {
      count: input.count,
    })
  );

export const useRechargeListMutation = () =>
  useCallBankMutation((id: string) =>
    apiSend<{ total: number }>('POST', `${LISTS}/${id}/recharge`)
  );

export const useNextRecordMutation = () =>
  useCallBankMutation((listId: string | null) =>
    apiSend<BankRecordDetail | null>('POST', '/call-bank/next', {
      listId: listId ?? undefined,
    })
  );

export const useReleaseRecordMutation = () =>
  useCallBankMutation((id: string) =>
    apiSend<null>('POST', `/call-bank/records/${id}/release`)
  );

export const useSaveCallResultMutation = () =>
  useCallBankMutation((input: SaveCallResultInput & { id: string }) => {
    const { id, ...body } = input;
    return apiSend<CallResultOutcome>(
      'POST',
      `/call-bank/records/${id}/result`,
      body
    );
  });

export const useReopenRecordMutation = () =>
  useCallBankMutation((id: string) =>
    apiSend<BankRecordDetail>('POST', `/call-bank/records/${id}/reopen`)
  );

export const useHandoverMutation = () =>
  useCallBankMutation(
    (input: { fromUserId: string; toUserId: string | null }) =>
      apiSend<HandoverResult>('POST', '/call-bank/handover', input)
  );
