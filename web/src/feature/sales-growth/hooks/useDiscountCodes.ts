'use client';

import {
  useCheckDiscountMutation,
  useCreateDiscountCodeMutation,
  useDecideDiscountCodeMutation,
  useDiscountCodesQuery,
  useRedeemDiscountMutation,
  type CreateDiscountCodeInput,
  type DiscountCheckInput,
  type DiscountDecision,
  type DiscountStatus,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUrlState } from '@/shared/hooks/useUrlState';

import { DISCOUNT_STATUS_LABELS } from '../constants/sales-growth-text';

const isStatus = (value: string): value is DiscountStatus =>
  value in DISCOUNT_STATUS_LABELS;

export function useDiscountCodes() {
  const url = useUrlState();
  const statusParam = url.get('status', '');
  const status = isStatus(statusParam) ? statusParam : undefined;
  const page = Number(url.get('page', '1')) || 1;
  const list = useDiscountCodesQuery({ page, status });
  const create = useCreateDiscountCodeMutation();
  const decide = useDecideDiscountCodeMutation();
  const session = useSession();

  return {
    status: status ?? '',
    page,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    isManager: session.isManager,
    setStatus: (value: string) =>
      url.set({ status: value || undefined, page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
    isSaving: create.isPending,
    saveError: create.error?.message,
    create: (input: CreateDiscountCodeInput, onDone: () => void) =>
      create.mutate(input, { onSuccess: onDone }),
    isDeciding: decide.isPending,
    decideError: decide.error?.message,
    decide: (id: string, decision: DiscountDecision) =>
      decide.mutate({ id, decision }),
  };
}

/** Check a code for a customer and, if wanted, record its use. */
export function useDiscountCheck() {
  const check = useCheckDiscountMutation();
  const redeem = useRedeemDiscountMutation();
  return {
    result: redeem.data ?? check.data,
    isRedeemed: redeem.isSuccess,
    isChecking: check.isPending,
    isRedeeming: redeem.isPending,
    error: check.error?.message ?? redeem.error?.message,
    check: (input: DiscountCheckInput) => {
      redeem.reset();
      check.mutate(input);
    },
    redeem: (input: DiscountCheckInput) => redeem.mutate(input),
  };
}
