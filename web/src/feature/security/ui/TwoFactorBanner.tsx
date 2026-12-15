'use client';

import Link from 'next/link';

import { SECURITY_TEXT as TEXT } from '../constants/security-text';
import { useTwoFactorReminder } from '../hooks/useSecuritySettings';

export const SECURITY_PATH = '/settings/security';

/** Reminds a user whose role must use two-step sign-in (12.11). */
export function TwoFactorBanner() {
  const isNeeded = useTwoFactorReminder();
  if (!isNeeded) return null;
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-warn-soft px-4 py-2 text-sm md:px-6"
    >
      <span>{TEXT.BANNER}</span>
      <Link
        href={SECURITY_PATH}
        className="min-h-9 content-center font-bold underline-offset-4 hover:underline"
      >
        {TEXT.BANNER_LINK}
      </Link>
    </div>
  );
}
