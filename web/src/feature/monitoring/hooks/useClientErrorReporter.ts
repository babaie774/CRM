'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { reportClientError } from '@/api';

/** Reports sent from one page load at most, so a loop can't flood the server. */
const MAX_REPORTS = 10;

const describe = (reason: unknown): { message: string; stack?: string } =>
  reason instanceof Error
    ? { message: `${reason.name}: ${reason.message}`, stack: reason.stack }
    : { message: String(reason) };

/** Sends uncaught browser errors to the tech team (16.17). */
export function useClientErrorReporter() {
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  useEffect(() => {
    pathRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const seen = new Set<string>();
    const send = (reason: unknown) => {
      const report = describe(reason);
      if (seen.size >= MAX_REPORTS || seen.has(report.message)) return;
      seen.add(report.message);
      void reportClientError({ ...report, path: pathRef.current });
    };
    const onError = (event: ErrorEvent) => send(event.error ?? event.message);
    const onRejection = (event: PromiseRejectionEvent) => send(event.reason);
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onRejection);
    };
  }, []);
}

/** For the error page: reports the error that broke the page once. */
export function useReportPageError(error: Error) {
  const pathname = usePathname();
  useEffect(() => {
    void reportClientError({
      message: `${error.name}: ${error.message}`,
      stack: error.stack,
      path: pathname,
    });
  }, [error, pathname]);
}
