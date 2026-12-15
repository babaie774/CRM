'use client';

import {
  useContractQuery,
  useContractStatusMutation,
  useInvoiceContractNowMutation,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';

export function useContractDetail(id: string) {
  const contract = useContractQuery(id);
  const status = useContractStatusMutation();
  const invoiceNow = useInvoiceContractNowMutation();
  return {
    contract: contract.data ?? null,
    isLoading: contract.isPending,
    hasError: contract.isError,
    setStatus: mutationState(status),
    invoiceNow: mutationState(invoiceNow),
    lastRun: invoiceNow.data ?? null,
  };
}
