'use client';

import { usePathname, useRouter } from 'next/navigation';

import { useLogoutMutation } from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';

import { NAVIGATION, type NavigationAccess } from '../constants/navigation';

const LOGIN_PATH = '/login';

const isActivePath = (pathname: string, href: string): boolean =>
  href === '/' ? pathname === '/' : pathname.startsWith(href);

export function usePanelShell() {
  const session = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const logout = useLogoutMutation();

  const canOpen: Record<NavigationAccess, boolean> = {
    all: true,
    managers: session.isManager,
    owner: session.isOwner,
  };
  const items = NAVIGATION.filter(
    item => session.hasPackage(item.packageKey) && canOpen[item.access ?? 'all']
  ).map(item => ({ ...item, isActive: isActivePath(pathname, item.href) }));

  const signOut = () =>
    logout.mutate(undefined, { onSettled: () => router.replace(LOGIN_PATH) });

  return {
    items,
    userName: session.profile?.fullName ?? '',
    tenantName: session.profile?.tenantName ?? '',
    isSigningOut: logout.isPending,
    signOut,
  };
}
