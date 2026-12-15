'use client';

import { useDeletePaymentMutation, usePaymentListQuery } from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { useUrlState } from '@/shared/hooks/useUrlState';

/** Every receipt and refund, newest first, by contact (18.07). */
export function usePaymentList() {
  const url = useUrlState();
  const session = useSession();
  const contactId = url.get('contact') || undefined;
  const page = Number(url.get('page', '1')) || 1;
  const list = usePaymentListQuery({ contactId, page });
  const contact = useContactOptions(
    contactId ? { value: contactId, label: url.get('name') || '—' } : null
  );
  return {
    page,
    contactId,
    contact,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    canDelete: session.isManager,
    remove: mutationState(useDeletePaymentMutation()),
    setContact: (option: { value: string; label: string } | null) => {
      contact.setSelected(option);
      url.set({ contact: option?.value, name: option?.label, page: undefined });
    },
    setPage: (value: number) => url.set({ page: value }),
  };
}
