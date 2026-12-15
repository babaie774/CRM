import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend, apiUrl } from '../http/request';

import type { PortalSession } from './portal-accounts.api';

/**
 * The customer portal. Its session is the customer's own (not a staff user),
 * so its cache keys start with "portal" and the cache is cleared on every
 * sign-in and sign-out. The backend pins every answer to that customer.
 */
export interface PortalField {
  key: string;
  label: string;
  type: string;
  value: string | number | boolean | string[] | null;
}

export interface PortalProfile {
  name: string;
  phone: string;
  fields: PortalField[];
}

export interface PortalFile {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface PortalSignIn {
  tenantSlug: string;
  phone: string;
  password: string;
}

const PORTAL_KEY = 'portal';

export const usePortalProfileQuery = () =>
  useQuery({
    queryKey: [PORTAL_KEY, 'me'],
    queryFn: () => apiGet<PortalProfile>('/portal/me'),
    retry: false,
  });

/** Asked only once the profile answered, so a signed-out visit sends one request. */
export const usePortalFilesQuery = (isSignedIn: boolean) =>
  useQuery({
    queryKey: [PORTAL_KEY, 'files'],
    queryFn: () => apiGet<PortalFile[]>('/portal/me/files'),
    retry: false,
    enabled: isSignedIn,
  });

export const usePortalSessionsQuery = () =>
  useQuery({
    queryKey: [PORTAL_KEY, 'sessions'],
    queryFn: () => apiGet<PortalSession[]>('/portal/me/sessions'),
    retry: false,
  });

export const portalFileUrl = (id: string): string =>
  apiUrl(`/portal/me/files/${id}/download`);

const useFreshSessionMutation = <TInput>(
  mutationFn: (input: TInput) => Promise<null>
) => {
  const client = useQueryClient();
  return useMutation({ mutationFn, onSettled: () => client.clear() });
};

export const usePortalLoginMutation = () =>
  useFreshSessionMutation((input: PortalSignIn) =>
    apiSend<null>('POST', '/portal/auth/login', input)
  );

export const useAcceptPortalInviteMutation = () =>
  useFreshSessionMutation((input: { token: string; password: string }) =>
    apiSend<null>('POST', '/portal/auth/accept-invite', input)
  );

export const usePortalLogoutMutation = () =>
  useFreshSessionMutation(() => apiSend<null>('POST', '/portal/auth/logout'));

/** Always answers the same, whether or not the phone has an account. */
export const useRequestPortalResetMutation = () =>
  useMutation({
    mutationFn: (input: { tenantSlug: string; phone: string }) =>
      apiSend<null>('POST', '/portal/auth/reset/request', input),
  });

export const useConfirmPortalResetMutation = () =>
  useMutation({
    mutationFn: (input: PortalSignIn & { code: string }) =>
      apiSend<null>('POST', '/portal/auth/reset/confirm', input),
  });

export const useChangePortalPasswordMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { currentPassword: string; password: string }) =>
      apiSend<null>('POST', '/portal/me/password', input),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: [PORTAL_KEY, 'sessions'] }),
  });
};

export const useRevokePortalSessionMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiSend<null>('DELETE', `/portal/me/sessions/${id}`),
    onSuccess: () =>
      client.invalidateQueries({ queryKey: [PORTAL_KEY, 'sessions'] }),
  });
};
