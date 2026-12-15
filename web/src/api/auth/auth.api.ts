import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
import { clearOfflinePages } from '../offline/offline-worker';

export type RoleType = 'ADMIN' | 'SUPPORT' | 'OWNER' | 'MANAGER' | 'AGENT';
export type PackageKey = 'core' | 'marketing' | 'education' | 'clinic';

export interface Profile {
  userId: string;
  fullName: string;
  phone: string;
  role: RoleType;
  tenantId: string | null;
  tenantName: string | null;
  packages: PackageKey[];
  isPlatformStaff: boolean;
  /** Platform staff inside a tenant with its owner's approval. */
  isSupportSession: boolean;
}

export interface LoginInput {
  tenantSlug?: string;
  phone: string;
  password: string;
  /** The 6-digit code of the authenticator app, when two-step sign-in is on. */
  otp?: string;
}

/** The login answer when the password was right but a code is needed. */
export const TWO_FACTOR_REQUIRED = 'TWO_FACTOR_REQUIRED';

export const PROFILE_QUERY_KEY = ['auth', 'me'] as const;

export const useProfileQuery = () =>
  useQuery({
    queryKey: PROFILE_QUERY_KEY,
    queryFn: () => apiGet<Profile>('/auth/me'),
    retry: false,
    staleTime: Infinity,
  });

/** A new session starts with an empty cache: nothing of another user is reused. */
export const useLoginMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) =>
      apiSend<Profile>('POST', '/auth/login', input),
    onSuccess: () => {
      clearOfflinePages();
      client.clear();
    },
  });
};

export const useLogoutMutation = () => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: () => apiSend<null>('POST', '/auth/logout'),
    onSettled: () => {
      clearOfflinePages();
      client.clear();
    },
  });
};

/** Silent resume on the login page: the refresh cookie is sent only to /api/auth. */
export const useResumeSessionMutation = () =>
  useMutation({
    mutationFn: () => apiSend<Profile>('POST', '/auth/refresh'),
  });
