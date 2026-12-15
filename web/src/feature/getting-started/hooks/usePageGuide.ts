'use client';

import { usePathname } from 'next/navigation';

import { useDismissGuideMutation, useDismissedGuidesQuery } from '@/api';

import { PAGE_GUIDES } from '../constants/start-text';

const DASHBOARD_KEY = 'dashboard';

/** The guide of the exact menu page (not of its detail pages). */
export function usePageGuide() {
  const pathname = usePathname();
  const dismissed = useDismissedGuidesQuery();
  const dismiss = useDismissGuideMutation();
  const text = PAGE_GUIDES[pathname];
  const key = pathname === '/' ? DASHBOARD_KEY : pathname.slice(1);
  const isHidden =
    !text ||
    dismissed.isPending ||
    Boolean(dismissed.data?.includes(key)) ||
    (dismiss.isPending && dismiss.variables === key);
  return {
    text: isHidden ? null : text,
    close: () => dismiss.mutate(key),
  };
}
