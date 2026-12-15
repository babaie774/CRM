import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/** Two-step sign-in of the signed-in user (12.09). */
export interface TwoFactorStatus {
  isEnabled: boolean;
  /** The organization asks this user's role to turn it on (12.11). */
  isRequired: boolean;
}

export interface TwoFactorSetup {
  secret: string;
  otpauthUrl: string;
}

/** Security and keep-time rules of the organization (12.11). */
export interface SecurityPolicy {
  requireTwoFactorForManagers: boolean;
  auditKeepDays: number | null;
  messageKeepDays: number | null;
  trashKeepDays: number;
  backupKeepDays: number;
  keepDaysMin: number;
  keepDaysMax: number;
}

export type SecurityPolicyInput = Pick<
  SecurityPolicy,
  'requireTwoFactorForManagers' | 'auditKeepDays' | 'messageKeepDays'
>;

export const SECURITY_AREA = 'security';

export const useTwoFactorStatusQuery = () =>
  useTenantQuery([SECURITY_AREA, 'two-factor'], () =>
    apiGet<TwoFactorStatus>('/auth/two-factor')
  );

export const useSecurityPolicyQuery = (isEnabled = true) =>
  useTenantQuery(
    [SECURITY_AREA, 'policy'],
    () => apiGet<SecurityPolicy>('/security/policy'),
    { isEnabled }
  );

const useSecurityMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [SECURITY_AREA]),
  });
};

export const useTwoFactorSetupMutation = () =>
  useMutation({
    mutationFn: () => apiSend<TwoFactorSetup>('POST', '/auth/two-factor/setup'),
  });

export const useTwoFactorEnableMutation = () =>
  useSecurityMutation((code: string) =>
    apiSend<TwoFactorStatus>('POST', '/auth/two-factor/enable', { code })
  );

export const useTwoFactorDisableMutation = () =>
  useSecurityMutation((password: string) =>
    apiSend<TwoFactorStatus>('POST', '/auth/two-factor/disable', { password })
  );

export const useSaveSecurityPolicyMutation = () =>
  useSecurityMutation((body: SecurityPolicyInput) =>
    apiSend<SecurityPolicy>('PUT', '/security/policy', body)
  );

/** One signed-in device of the current user (12.10). */
export interface UserSession {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  lastUsedAt: string;
  isCurrent: boolean;
}

export const useSessionsQuery = () =>
  useTenantQuery([SECURITY_AREA, 'sessions'], () =>
    apiGet<UserSession[]>('/auth/sessions')
  );

export const useRevokeSessionMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiSend<null>('DELETE', `/auth/sessions/${id}`),
    onSuccess: () => invalidateAreas(client, [SECURITY_AREA]),
  });
};

export const useChangePasswordMutation = () =>
  useMutation({
    mutationFn: (input: { currentPassword: string; newPassword: string }) =>
      apiSend<null>('POST', '/auth/password', input),
  });
