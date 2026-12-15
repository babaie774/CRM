'use client';

import { useServiceStatusQuery } from '@/api';

/** The state of each outside service, refreshed every minute (16.10). */
export function useServiceHealth() {
  const report = useServiceStatusQuery();
  return {
    report: report.data ?? null,
    isLoading: report.isPending,
    hasError: report.isError,
  };
}
