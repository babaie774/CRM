import type { ReactNode } from 'react';

import { PORTAL_TEXT } from '../constants/portal-text';

/** The narrow centred card of the sign-in pages. */
export function PortalCard({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-page p-4">
      <div className="w-full max-w-sm rounded-lg border border-line bg-surface p-6">
        <p className="mb-4 text-sm text-muted">{PORTAL_TEXT.BRAND}</p>
        {children}
      </div>
    </main>
  );
}
