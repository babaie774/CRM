'use client';

import {
  useAddServiceCreditMutation,
  useGroupAttendeeMutation,
  useGroupSessionQuery,
  useGroupSessionsQuery,
  useSaveGroupSessionMutation,
  useServiceCreditsQuery,
} from '@/api';
import { mutationState } from '@/shared/hooks/mutation-state';
import { useContactOptions } from '@/shared/hooks/useContactOptions';
import { useUrlState } from '@/shared/hooks/useUrlState';

export function useGroupSessionsPage() {
  const url = useUrlState();
  const isUpcoming = url.get('upcoming', '1') === '1';
  const page = Number(url.get('page', '1')) || 1;
  const list = useGroupSessionsQuery({
    isUpcoming: isUpcoming || undefined,
    page,
  });
  const save = useSaveGroupSessionMutation();
  return {
    isUpcoming,
    page,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    save: mutationState(save),
    setUpcoming: (value: boolean) =>
      url.set({ upcoming: value ? undefined : '0', page: undefined }),
    setPage: (value: number) => url.set({ page: value }),
  };
}

export function useGroupSession(id: string) {
  const query = useGroupSessionQuery(id);
  const save = useSaveGroupSessionMutation();
  const attendee = useGroupAttendeeMutation();
  const contacts = useContactOptions();
  const credits = useServiceCreditsQuery(contacts.selected?.value ?? '');
  return {
    session: query.data,
    isLoading: query.isPending,
    hasError: query.isError,
    save: mutationState(save),
    attendee: mutationState(attendee),
    contacts,
    credits: (credits.data ?? []).filter(item => item.used < item.total),
  };
}

export function useContactCredits(contactId: string) {
  const credits = useServiceCreditsQuery(contactId);
  const add = useAddServiceCreditMutation();
  return {
    credits: credits.data ?? [],
    isLoading: credits.isPending,
    add: mutationState(add),
  };
}
