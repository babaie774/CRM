'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

import {
  ApiError,
  useAssignResellerCustomerMutation,
  useContactResellerQuery,
  usePortalResellerCustomersQuery,
  usePortalResellerInvoicesQuery,
  usePortalResellerSummaryQuery,
  useReleaseResellerCustomerMutation,
  useResellerCustomersQuery,
  useResellerInvoicesQuery,
  useResellerSummaryQuery,
  useResellersQuery,
  useSaveResellerMutation,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';
import { daysAgoInputDate, todayInputDate } from '@/shared/utils/format';

import { RESELLER_PATHS } from '../constants/resellers-text';

const DEFAULT_DAYS = 30;
const UNAUTHORIZED = 401;

function useRange() {
  const [from, setFrom] = useState(daysAgoInputDate(DEFAULT_DAYS));
  const [to, setTo] = useState(todayInputDate());
  return { from, setFrom, to, setTo };
}

export function useResellersPage() {
  const list = useResellersQuery();
  return {
    resellers: list.data ?? [],
    isLoading: list.isPending,
    hasError: list.isError,
    save: mutationState(useSaveResellerMutation()),
  };
}

export function useResellerDetail(id: string) {
  const range = useRange();
  const [page, setPage] = useState(1);
  const list = useResellersQuery();
  const summary = useResellerSummaryQuery(id, {
    from: range.from,
    to: range.to,
  });
  const customers = useResellerCustomersQuery(id);
  const invoices = useResellerInvoicesQuery(id, page);
  return {
    reseller: (list.data ?? []).find(row => row.id === id) ?? null,
    range,
    summary: summary.data ?? null,
    summaryError: summary.error?.message,
    customers: customers.data ?? [],
    isLoading: customers.isPending || list.isPending,
    invoices: invoices.data?.items ?? [],
    invoiceTotal: invoices.data?.total ?? 0,
    page,
    setPage,
    assign: mutationState(useAssignResellerCustomerMutation()),
    release: mutationState(useReleaseResellerCustomerMutation()),
  };
}

/** Whether a contact is a reseller, or which reseller serves them. */
export function useContactReseller(contactId: string) {
  const session = useSession();
  const isOn = session.hasPackage('marketing');
  const link = useContactResellerQuery(contactId, isOn);
  return {
    isOn,
    isManager: session.isManager,
    link: link.data ?? null,
    release: mutationState(useReleaseResellerCustomerMutation()),
  };
}

/** The reseller's own page in the portal. */
export function usePortalReseller() {
  const router = useRouter();
  const range = useRange();
  const [page, setPage] = useState(1);
  const customers = usePortalResellerCustomersQuery();
  const isAllowed = customers.isSuccess;
  const summary = usePortalResellerSummaryQuery(
    { from: range.from, to: range.to },
    isAllowed
  );
  const invoices = usePortalResellerInvoicesQuery(page, isAllowed);
  const isSignedOut =
    customers.error instanceof ApiError &&
    customers.error.status === UNAUTHORIZED;

  useEffect(() => {
    if (isSignedOut) router.replace(RESELLER_PATHS.portalLogin);
  }, [isSignedOut, router]);

  return {
    range,
    isLoading: customers.isPending || isSignedOut,
    error: isSignedOut ? undefined : customers.error?.message,
    summary: summary.data ?? null,
    summaryError: summary.error?.message,
    customers: customers.data ?? [],
    invoices: invoices.data?.items ?? [],
    invoiceTotal: invoices.data?.total ?? 0,
    page,
    setPage,
  };
}
