'use client';

import { useState } from 'react';

import {
  useContactPortalAccountQuery,
  useInvitePortalAccountMutation,
  usePortalAccountActionMutation,
  usePortalAccountSessionsQuery,
  usePortalAccountsQuery,
  type PortalAccountAction,
  type PortalAccountStatus,
  type PortalInvite,
} from '@/api';

const isInvite = (value: unknown): value is PortalInvite =>
  typeof value === 'object' && value !== null && 'inviteUrl' in value;

/** Actions shared by the list and the contact panel; keeps a new invite link once. */
function useAccountActions() {
  const action = usePortalAccountActionMutation();
  const invite = useInvitePortalAccountMutation();
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  return {
    inviteUrl,
    clearInviteUrl: () => setInviteUrl(null),
    isInviting: invite.isPending,
    inviteError: invite.error?.message,
    invite: (contactId: string) =>
      invite.mutate(contactId, {
        onSuccess: result => setInviteUrl(result.inviteUrl),
      }),
    actingId: action.isPending ? (action.variables?.id ?? null) : null,
    actionError: action.error?.message,
    act: (id: string, kind: PortalAccountAction) =>
      action.mutate(
        { id, action: kind },
        {
          onSuccess: result => {
            if (isInvite(result)) setInviteUrl(result.inviteUrl);
          },
        }
      ),
  };
}

export function usePortalAccounts() {
  const [status, setStatus] = useState<PortalAccountStatus | undefined>();
  const [page, setPage] = useState(1);
  const list = usePortalAccountsQuery({ status, page });
  return {
    status,
    setStatus: (next: PortalAccountStatus | undefined) => {
      setStatus(next);
      setPage(1);
    },
    page,
    setPage,
    result: list.data,
    isLoading: list.isPending,
    hasError: list.isError,
    ...useAccountActions(),
  };
}

export function useContactPortalAccount(contactId: string) {
  const query = useContactPortalAccountQuery(contactId);
  return {
    account: query.data ?? null,
    isLoading: query.isPending,
    hasError: query.isError,
    ...useAccountActions(),
  };
}

export function usePortalAccountSessions(id: string | null) {
  const query = usePortalAccountSessionsQuery(id);
  return {
    sessions: query.data ?? [],
    isLoading: query.isPending,
    hasError: query.isError,
  };
}
