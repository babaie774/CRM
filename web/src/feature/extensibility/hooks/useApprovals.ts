'use client';

import {
  useApprovalFlowsQuery,
  useApprovalsQuery,
  useCancelApprovalMutation,
  useCreateApprovalMutation,
  useDecideApprovalMutation,
  useSaveApprovalFlowMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { useSession } from '@/shared/hooks/auth/useSession';

import { APPROVAL_STATUS_LABELS, SCOPE_LABELS } from '../constants/ext-text';
import type { ApprovalScope, ApprovalStatus } from './types';

const isScope = (value: string): value is ApprovalScope =>
  value in SCOPE_LABELS;
const isStatus = (value: string): value is ApprovalStatus =>
  value in APPROVAL_STATUS_LABELS;

export function useApprovalsPage() {
  const url = useUrlState();
  const scopeParam = url.get('scope', 'waiting');
  const scope = isScope(scopeParam) ? scopeParam : 'waiting';
  const statusParam = url.get('status');
  const status = isStatus(statusParam) ? statusParam : undefined;
  const page = Number(url.get('page', '1')) || 1;
  const list = useApprovalsQuery({ scope, status, page });
  const flows = useApprovalFlowsQuery();
  const create = useCreateApprovalMutation();
  const decide = useDecideApprovalMutation();
  const cancel = useCancelApprovalMutation();
  const session = useSession();
  return {
    scope,
    status: status ?? '',
    page,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    flows: (flows.data ?? []).filter(flow => flow.isActive),
    myId: session.profile?.userId ?? '',
    create: mutationState(create),
    decide: mutationState(decide),
    cancel: mutationState(cancel),
    setScope: (value: string) => url.set({ scope: value, page: undefined }),
    setStatus: (value: string) =>
      url.set({ status: value || undefined, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
  };
}

export function useFlowSettings() {
  const flows = useApprovalFlowsQuery();
  const save = useSaveApprovalFlowMutation();
  const session = useSession();
  return {
    flows: flows.data ?? [],
    isLoading: flows.isPending,
    hasError: flows.isError,
    canEdit: session.isManager,
    save: mutationState(save),
  };
}
