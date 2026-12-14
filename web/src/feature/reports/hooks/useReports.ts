'use client';

import {
  useCallReportQuery,
  useOrgUnitsQuery,
  useSalesReportQuery,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { useUrlState } from '@/shared/hooks/useUrlState';
import { todayInputDate } from '@/shared/utils/format';

import { DEFAULT_RANGE_DAYS } from '../constants/reports-text';

const DAY_MS = 86_400_000;

const daysBefore = (date: string, days: number): string =>
  new Date(new Date(date).getTime() - days * DAY_MS).toISOString().slice(0, 10);

export function useReports() {
  const url = useUrlState();
  const session = useSession();
  const today = todayInputDate();
  const range = {
    from: url.get('from', daysBefore(today, DEFAULT_RANGE_DAYS - 1)),
    to: url.get('to', today),
    unitId: url.get('unit', ''),
  };
  const units = useOrgUnitsQuery(session.isManager);
  const sales = useSalesReportQuery(range, session.isManager);
  const calls = useCallReportQuery(range);
  return {
    range,
    setRange: (next: { from?: string; to?: string }) => url.set(next),
    units: (units.data ?? []).map(unit => ({
      value: unit.id,
      label: unit.name,
    })),
    setUnit: (unit: string) => url.set({ unit }),
    canSeeSales: session.isManager,
    sales: sales.data ?? null,
    calls: calls.data,
    isLoading: calls.isPending,
    hasError: sales.isError || calls.isError,
  };
}
