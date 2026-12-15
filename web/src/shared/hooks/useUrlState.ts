'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback } from 'react';

/** Filters, tabs and page numbers live in the URL (api-data-access-rules.mdc). */
export function useUrlState() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const get = useCallback(
    (key: string, fallback = ''): string => params.get(key) ?? fallback,
    [params]
  );

  const set = useCallback(
    (changes: Record<string, string | number | undefined>) => {
      const next = new URLSearchParams(params.toString());
      Object.entries(changes).forEach(([key, value]) => {
        if (value === undefined || value === '') next.delete(key);
        else next.set(key, String(value));
      });
      const search = next.toString();
      router.replace(search ? `${pathname}?${search}` : pathname);
    },
    [params, pathname, router]
  );

  return { get, set };
}
