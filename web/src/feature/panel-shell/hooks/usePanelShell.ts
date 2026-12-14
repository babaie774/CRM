'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

import {
  useClinicSettingsQuery,
  useInstallationQuery,
  useLogoutMutation,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';

import {
  ECONOMY_CLINIC_HREFS,
  NAVIGATION,
  type NavigationAccess,
} from '../constants/navigation';

const LOGIN_PATH = '/login';
const VENDOR_PATH = '/vendor';

const isUnder = (pathname: string, href: string): boolean =>
  href === '/'
    ? pathname === '/'
    : pathname === href || pathname.startsWith(`${href}/`);

/** The longest menu link that holds the page, so /reports/sales is not also /reports. */
const activeHref = (pathname: string, hrefs: string[]): string | undefined =>
  hrefs
    .filter(href => isUnder(pathname, href))
    .sort((a, b) => b.length - a.length)[0];

export function usePanelShell() {
  const session = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const logout = useLogoutMutation();
  const isStaff = Boolean(session.profile?.isPlatformStaff);

  /** Platform staff have no tenant here: send them to the vendor panel. */
  useEffect(() => {
    if (isStaff) router.replace(VENDOR_PATH);
  }, [isStaff, router]);

  const canOpen: Record<NavigationAccess, boolean> = {
    all: true,
    managers: session.isManager,
    owner: session.isOwner,
  };
  // Unknown while loading: items of either kind stay hidden until then.
  const deployment = useInstallationQuery().data?.mode ?? null;
  const hasClinic = session.hasPackage('clinic');
  const isEconomy = Boolean(
    useClinicSettingsQuery(hasClinic).data?.isEconomy && hasClinic
  );
  const visible = NAVIGATION.filter(
    item =>
      session.hasPackage(item.packageKey) &&
      canOpen[item.access ?? 'all'] &&
      (!item.deployment || item.deployment === deployment) &&
      (!isEconomy || ECONOMY_CLINIC_HREFS.has(item.href))
  );
  const current = activeHref(
    pathname,
    visible.map(item => item.href)
  );
  const items = visible.map(item => ({
    ...item,
    isActive: item.href === current,
  }));

  const signOut = () =>
    logout.mutate(undefined, { onSettled: () => router.replace(LOGIN_PATH) });

  return {
    items,
    userName: session.profile?.fullName ?? '',
    tenantName: session.profile?.tenantName ?? '',
    isSigningOut: logout.isPending,
    isSupportSession: Boolean(session.profile?.isSupportSession),
    signOut,
  };
}
