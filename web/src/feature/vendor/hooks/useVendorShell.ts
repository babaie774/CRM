'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { useLogoutMutation } from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';

import { DESK_PATHS, DESK_TEXT } from '../constants/desk-text';
import { VENDOR_PATHS, VENDOR_TEXT as TEXT } from '../constants/vendor-text';

/** A function, so the labels follow the current language. */
const items = () => [
  { href: VENDOR_PATHS.customers, label: TEXT.CUSTOMERS },
  { href: VENDOR_PATHS.plans, label: TEXT.PLANS },
  { href: VENDOR_PATHS.support, label: TEXT.SUPPORT },
  { href: DESK_PATHS.desk, label: DESK_TEXT.DESK },
  { href: DESK_PATHS.followUps, label: DESK_TEXT.FOLLOW_UPS },
];

/** Only platform staff stay here; tenant users go back to their panel. */
export function useVendorShell() {
  const session = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const logout = useLogoutMutation();
  const profile = session.profile;
  const isStaff = Boolean(profile?.isPlatformStaff);

  useEffect(() => {
    if (session.isSignedOut) router.replace(VENDOR_PATHS.login);
    else if (profile && !profile.isPlatformStaff)
      router.replace(VENDOR_PATHS.panel);
  }, [session.isSignedOut, profile, router]);

  const list = items();
  const current = list.filter(
    item =>
      pathname === item.href ||
      (item.href !== VENDOR_PATHS.customers &&
        pathname.startsWith(`${item.href}/`))
  )[0]?.href;
  const active =
    current ??
    (pathname.startsWith('/vendor/customers') ? VENDOR_PATHS.customers : '');

  return {
    isReady: isStaff,
    userName: profile?.fullName ?? '',
    items: list.map(item => ({ ...item, isActive: item.href === active })),
    isSigningOut: logout.isPending,
    signOut: () =>
      logout.mutate(undefined, {
        onSettled: () => router.replace(VENDOR_PATHS.login),
      }),
  };
}
