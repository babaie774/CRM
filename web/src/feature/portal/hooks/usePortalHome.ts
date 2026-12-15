'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import {
  ApiError,
  portalFileUrl,
  useChangePortalPasswordMutation,
  usePortalFilesQuery,
  usePortalPageListQuery,
  usePortalLogoutMutation,
  usePortalNoticesQuery,
  usePortalProfileQuery,
  usePortalResellerStatusQuery,
  usePortalSessionsQuery,
  usePortalStudentsQuery,
  useReadPortalNoticesMutation,
  useRevokePortalSessionMutation,
} from '@/api';

import { PORTAL_PATHS } from '../constants/portal-text';

const UNAUTHORIZED = 401;

export function usePortalHome() {
  const router = useRouter();
  const profile = usePortalProfileQuery();
  const files = usePortalFilesQuery(profile.isSuccess);
  const students = usePortalStudentsQuery(profile.isSuccess);
  const pages = usePortalPageListQuery(profile.isSuccess);
  const reseller = usePortalResellerStatusQuery(profile.isSuccess);
  const logout = usePortalLogoutMutation();
  const notices = usePortalNoticesQuery(profile.isSuccess);
  const readNotices = useReadPortalNoticesMutation();
  const isSignedOut =
    profile.error instanceof ApiError && profile.error.status === UNAUTHORIZED;

  useEffect(() => {
    if (isSignedOut) router.replace(PORTAL_PATHS.LOGIN);
  }, [isSignedOut, router]);

  return {
    profile: profile.data,
    isLoading: profile.isPending || isSignedOut,
    hasError: profile.isError && !isSignedOut,
    files: files.data ?? [],
    filesLoading: files.isPending,
    hasEducation: (students.data?.length ?? 0) > 0,
    isReseller: reseller.data?.isReseller ?? false,
    pages: pages.data ?? [],
    notices: notices.data ?? [],
    unreadNotices: (notices.data ?? []).filter(notice => !notice.isRead).length,
    readNotices: () => readNotices.mutate(),
    isReadingNotices: readNotices.isPending,
    fileUrl: portalFileUrl,
    isLoggingOut: logout.isPending,
    logout: () =>
      logout.mutate(undefined, {
        onSettled: () => router.replace(PORTAL_PATHS.LOGIN),
      }),
  };
}

export function usePortalSessions() {
  const sessions = usePortalSessionsQuery();
  const revoke = useRevokePortalSessionMutation();
  return {
    sessions: sessions.data ?? [],
    isLoading: sessions.isPending,
    revokingId: revoke.isPending ? (revoke.variables ?? null) : null,
    error: revoke.error?.message,
    revoke: (id: string) => revoke.mutate(id),
  };
}

export function usePortalPassword() {
  const change = useChangePortalPasswordMutation();
  return {
    isSaving: change.isPending,
    isChanged: change.isSuccess,
    error: change.error?.message,
    change: (
      input: { currentPassword: string; password: string },
      onDone: () => void
    ) => change.mutate(input, { onSuccess: onDone }),
  };
}
