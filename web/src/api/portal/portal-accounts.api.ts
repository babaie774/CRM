import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type PortalAccountStatus = 'invited' | 'active' | 'disabled';

export interface PortalAccount {
  id: string;
  contactId: string;
  contactName: string | null;
  phone: string;
  status: PortalAccountStatus;
  inviteExpiresAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface PortalSession {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  lastUsedAt: string;
  createdAt: string;
  isCurrent: boolean;
}

export interface PortalInvite {
  account: PortalAccount;
  /** Also sent to the customer by SMS. Shown once. */
  inviteUrl: string;
}

export interface PortalAccountFilter {
  status?: PortalAccountStatus;
  page: number;
}

export const PORTAL_ACCOUNTS_AREA = 'portal-accounts';
const PAGE_LIMIT = 20;

const usePortalAccountMutation = <TInput, TResult>(
  mutationFn: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => invalidateAreas(client, [PORTAL_ACCOUNTS_AREA]),
  });
};

export const usePortalAccountsQuery = (filter: PortalAccountFilter) =>
  useTenantQuery([PORTAL_ACCOUNTS_AREA, 'list', filter], () =>
    apiPage<PortalAccount>('/portal-accounts', {
      ...filter,
      limit: PAGE_LIMIT,
    })
  );

export const useContactPortalAccountQuery = (contactId: string) =>
  useTenantQuery([PORTAL_ACCOUNTS_AREA, 'contact', contactId], () =>
    apiPage<PortalAccount>('/portal-accounts', { contactId, limit: 1 }).then(
      page => page.items[0] ?? null
    )
  );

export const usePortalAccountSessionsQuery = (id: string | null) =>
  useTenantQuery([PORTAL_ACCOUNTS_AREA, 'sessions', id], () =>
    id
      ? apiGet<PortalSession[]>(`/portal-accounts/${id}/sessions`)
      : Promise.resolve([])
  );

export const useInvitePortalAccountMutation = () =>
  usePortalAccountMutation((contactId: string) =>
    apiSend<PortalInvite>('POST', '/portal-accounts', { contactId })
  );

export type PortalAccountAction =
  'resend' | 'disable' | 'enable' | 'revoke-sessions';

export const usePortalAccountActionMutation = () =>
  usePortalAccountMutation(
    (input: { id: string; action: PortalAccountAction }) =>
      apiSend<PortalAccount | PortalInvite | null>(
        'POST',
        `/portal-accounts/${input.id}/${input.action}`
      )
  );
