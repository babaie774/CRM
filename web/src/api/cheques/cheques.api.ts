import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type ChequeDirection = 'received' | 'paid';
export type ChequeStatus =
  | 'pending'
  | 'deposited'
  | 'cleared'
  | 'bounced'
  | 'spent'
  | 'returned'
  | 'cancelled';

export interface Cheque {
  id: string;
  direction: ChequeDirection;
  status: ChequeStatus;
  sayadNumber: string;
  serialNumber: string | null;
  bankName: string;
  branchName: string | null;
  partyName: string;
  amount: number;
  issueDate: string | null;
  dueDate: string;
  contactId: string | null;
  contactName: string | null;
  invoiceId: string | null;
  spentTo: string | null;
  note: string | null;
  nextStatuses: ChequeStatus[];
  createdAt: string;
}

export interface ChequeEvent {
  id: string;
  fromStatus: ChequeStatus | null;
  toStatus: ChequeStatus;
  note: string | null;
  userId: string | null;
  at: string;
}

export interface ChequeDetail extends Cheque {
  history: ChequeEvent[];
}

export interface ChequeBucket {
  count: number;
  amount: number;
}

export interface ChequeSideSummary {
  open: ChequeBucket;
  overdue: ChequeBucket;
  dueSoon: ChequeBucket;
  bounced: ChequeBucket;
}

export interface ChequeSummary {
  received: ChequeSideSummary;
  paid: ChequeSideSummary;
  dueSoonDays: number;
}

export interface SaveChequeInput {
  direction: ChequeDirection;
  sayadNumber: string;
  serialNumber?: string;
  bankName: string;
  branchName?: string;
  partyName: string;
  amount: number;
  issueDate?: string;
  dueDate: string;
  contactId?: string;
  invoiceId?: string;
  note?: string;
}

export interface ChangeChequeStatusInput {
  status: ChequeStatus;
  spentTo?: string;
  note?: string;
}

export interface ChequeFilter {
  direction?: ChequeDirection;
  status?: ChequeStatus;
  contactId?: string;
  search?: string;
  page: number;
}

const CHEQUES_AREA = 'cheques';
const PAGE_LIMIT = 20;

const useChequeMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [CHEQUES_AREA]),
  });
};

export const useChequesQuery = (filter: ChequeFilter, isEnabled = true) =>
  useTenantQuery(
    [CHEQUES_AREA, 'list', filter],
    () =>
      apiPage<Cheque>('/cheques', {
        direction: filter.direction,
        status: filter.status,
        contactId: filter.contactId,
        search: filter.search || undefined,
        page: filter.page,
        limit: PAGE_LIMIT,
      }),
    { isEnabled }
  );

export const useChequeSummaryQuery = () =>
  useTenantQuery([CHEQUES_AREA, 'summary'], () =>
    apiGet<ChequeSummary>('/cheques/summary')
  );

export const useChequeQuery = (id: string) =>
  useTenantQuery([CHEQUES_AREA, 'one', id], () =>
    apiGet<ChequeDetail>(`/cheques/${id}`)
  );

export const useSaveChequeMutation = () =>
  useChequeMutation((input: { id?: string; body: SaveChequeInput }) =>
    input.id
      ? apiSend<Cheque>('PUT', `/cheques/${input.id}`, input.body)
      : apiSend<Cheque>('POST', '/cheques', input.body)
  );

export const useChequeStatusMutation = () =>
  useChequeMutation((input: { id: string; body: ChangeChequeStatusInput }) =>
    apiSend<Cheque>('POST', `/cheques/${input.id}/status`, input.body)
  );

export const useDeleteChequeMutation = () =>
  useChequeMutation((id: string) => apiSend<null>('DELETE', `/cheques/${id}`));
