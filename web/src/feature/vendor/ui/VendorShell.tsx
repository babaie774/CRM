'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

import { LoadingRows } from '@/shared/components/base/StateViews';

import { VENDOR_TEXT as TEXT } from '../constants/vendor-text';
import { useVendorShell } from '../hooks/useVendorShell';

/** The vendor's own panel for platform staff (section 29). */
export function VendorShell({ children }: { children: ReactNode }) {
  const shell = useVendorShell();
  return (
    <div className="flex min-h-screen flex-col bg-page md:flex-row">
      <aside className="shrink-0 bg-sidebar text-sidebar-text md:flex md:w-60 md:flex-col">
        <div className="px-5 py-4">
          <p className="text-lg font-bold text-accent">{TEXT.PANEL_NAME}</p>
        </div>
        <nav aria-label={TEXT.NAV_LABEL} className="md:flex-1">
          <ul className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:overflow-visible">
            {shell.items.map(item => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={item.isActive ? 'page' : undefined}
                  className="block rounded-md px-3 py-2 whitespace-nowrap hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-accent aria-[current=page]:bg-sidebar-hover aria-[current=page]:font-bold aria-[current=page]:text-accent"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center justify-between gap-3 border-t border-sidebar-hover px-5 py-3 md:block">
          <p className="truncate text-sm">{shell.userName}</p>
          <button
            type="button"
            onClick={shell.signOut}
            disabled={shell.isSigningOut}
            className="min-h-9 text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent md:mt-2"
          >
            {TEXT.LOGOUT}
          </button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-6">
        {shell.isReady ? children : <LoadingRows />}
      </main>
    </div>
  );
}
