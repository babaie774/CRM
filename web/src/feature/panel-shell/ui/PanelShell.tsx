import Link from 'next/link';
import type { ReactNode } from 'react';

import {
  CORE_NAVIGATION,
  MAIN_NAVIGATION_LABEL,
  PRODUCT_NAME,
} from '../constants/navigation';

export function PanelShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-page">
      <aside className="w-60 shrink-0 bg-sidebar text-sidebar-text">
        <p className="px-5 py-4 text-lg font-bold text-accent">
          {PRODUCT_NAME}
        </p>
        <nav aria-label={MAIN_NAVIGATION_LABEL}>
          <ul className="flex flex-col gap-1 px-3">
            {CORE_NAVIGATION.map(item => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block rounded-md px-3 py-2 whitespace-nowrap hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-accent"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
