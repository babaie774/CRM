'use client';

import { useProfileQuery, type PackageKey, type RoleType } from '@/api';

const MANAGER_ROLES: RoleType[] = ['OWNER', 'MANAGER'];

/** The one place that reads the signed-in user, role and packages (panel-security.mdc). */
export function useSession() {
  const profile = useProfileQuery();
  const data = profile.data;
  return {
    profile: data,
    isLoading: profile.isPending,
    isSignedOut: profile.isError,
    hasPackage: (key: PackageKey) => Boolean(data?.packages.includes(key)),
    isManager: Boolean(data && MANAGER_ROLES.includes(data.role)),
    isOwner: data?.role === 'OWNER',
  };
}
