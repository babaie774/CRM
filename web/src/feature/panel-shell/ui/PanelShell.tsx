'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

import { SHELL_TEXT } from '../constants/navigation';
import { usePanelShell } from '../hooks/usePanelShell';

export function PanelShell({
  search,
  alerts,
  children,
}: {
  search?: ReactNode;
  alerts?: ReactNode;
  children: ReactNode;
}) {
  const shell = usePanelShell();
  return (
    <div className="flex min-h-screen flex-col bg-page md:flex-row">
      <aside className="shrink-0 bg-sidebar text-sidebar-text md:flex md:w-60 md:flex-col">
        <div className="px-5 py-4">
          <p className="text-lg font-bold text-accent">
            {SHELL_TEXT.PRODUCT_NAME}
          </p>
          <p className="mt-1 truncate text-xs">{shell.tenantName}</p>
        </div>
        <nav
          aria-label={SHELL_TEXT.MAIN_NAVIGATION_LABEL}
          className="md:flex-1"
        >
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
        <div className="hidden border-t border-sidebar-hover px-5 py-4 md:block">
          <p className="truncate text-sm">{shell.userName}</p>
          <button
            type="button"
            onClick={shell.signOut}
            disabled={shell.isSigningOut}
            className="mt-2 min-h-9 text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
          >
            {SHELL_TEXT.LOGOUT_LABEL}
          </button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        {search ? (
          <header className="border-b border-line bg-surface px-4 py-3 md:px-6">
            {search}
          </header>
        ) : null}
        {shell.isSupportSession ? (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-warn-soft px-4 py-2 text-sm md:px-6"
          >
            <span>{SHELL_TEXT.SUPPORT_BANNER}</span>
            <button
              type="button"
              onClick={shell.signOut}
              disabled={shell.isSigningOut}
              className="min-h-9 rounded-md border border-line bg-surface px-3 text-sm hover:bg-page focus-visible:outline-2 focus-visible:outline-accent"
            >
              {SHELL_TEXT.SUPPORT_EXIT}
            </button>
          </div>
        ) : null}
        {alerts}
        <main className="min-w-0 flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
