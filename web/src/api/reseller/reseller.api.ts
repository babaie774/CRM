import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

/* Resellers and country representatives (25.10) */

export interface Reseller {
  id: string;
  contactId: string;
  contactName: string | null;
  region: string | null;
  commissionRate: number;
  isActive: boolean;
  note: string | null;
  customers: number;
}

export interface SaveResellerInput {
  contactId: string;
  region: string | null;
  commissionRate: number;
  isActive: boolean;
  note: string | null;
}

export interface ResellerCustomer {
  contactId: string;
  name: string | null;
  assignedAt: string;
  paidTotal: number;
}

export interface ResellerSummary {
  region: string | null;
  commissionRate: number;
  customers: number;
  payingCustomers: number;
  sales: number;
  commission: number;
}

export interface ResellerInvoice {
  id: string;
  number: number;
  contactId: string;
  contactName: string | null;
  issueDate: string;
  status: string;
  total: number;
  paidTotal: number;
}

export interface ContactReseller {
  asReseller: Reseller | null;
  servedBy: Reseller | null;
}

export interface ResellerRange {
  from: string;
  to: string;
}

const RESELLER_AREA = 'resellers';
const PAGE_LIMIT = 30;

export const useResellersQuery = (isEnabled = true) =>
  useTenantQuery([RESELLER_AREA, 'list', isEnabled], () =>
    isEnabled ? apiGet<Reseller[]>('/resellers') : Promise.resolve([])
  );

export const useResellerCustomersQuery = (id: string) =>
  useTenantQuery([RESELLER_AREA, 'customers', id], () =>
    apiGet<ResellerCustomer[]>(`/resellers/${id}/customers`)
  );

export const useResellerSummaryQuery = (id: string, range: ResellerRange) =>
  useTenantQuery([RESELLER_AREA, 'summary', id, range], () =>
    apiGet<ResellerSummary>(`/resellers/${id}/summary`, { ...range })
  );

export const useResellerInvoicesQuery = (id: string, page: number) =>
  useTenantQuery([RESELLER_AREA, 'invoices', id, page], () =>
    apiPage<ResellerInvoice>(`/resellers/${id}/invoices`, {
      page,
      limit: PAGE_LIMIT,
    })
  );

export const useContactResellerQuery = (
  contactId: string,
  isEnabled: boolean
) =>
  useTenantQuery([RESELLER_AREA, 'contact', contactId, isEnabled], () =>
    isEnabled
      ? apiGet<ContactReseller>(`/resellers/contacts/${contactId}`)
      : Promise.resolve({ asReseller: null, servedBy: null })
  );

const useResellerMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [RESELLER_AREA]),
  });
};

export const useSaveResellerMutation = () =>
  useResellerMutation((input: SaveResellerInput & { id?: string }) => {
    const { id, ...body } = input;
    return id
      ? apiSend<Reseller>('PUT', `/resellers/${id}`, body)
      : apiSend<Reseller>('POST', '/resellers', body);
  });

export const useAssignResellerCustomerMutation = () =>
  useResellerMutation((input: { resellerId: string; contactId: string }) =>
    apiSend<ResellerCustomer[]>(
      'POST',
      `/resellers/${input.resellerId}/customers`,
      { contactId: input.contactId }
    )
  );

export const useReleaseResellerCustomerMutation = () =>
  useResellerMutation((contactId: string) =>
    apiSend<null>('DELETE', `/resellers/customers/${contactId}`)
  );

/* The reseller's own portal pages; keys start with "portal". */

const PORTAL_KEY = ['portal', 'reseller'];

export const usePortalResellerSummaryQuery = (
  range: ResellerRange,
  isEnabled: boolean
) =>
  useQuery({
    queryKey: [...PORTAL_KEY, 'summary', range],
    queryFn: () =>
      apiGet<ResellerSummary>('/portal/reseller/summary', { ...range }),
    retry: false,
    enabled: isEnabled,
  });

/** True for an active reseller; the portal home shows their page then. */
export const usePortalResellerStatusQuery = (isEnabled: boolean) =>
  useQuery({
    queryKey: [...PORTAL_KEY, 'status'],
    queryFn: () => apiGet<{ isReseller: boolean }>('/portal/reseller/status'),
    retry: false,
    enabled: isEnabled,
  });

export const usePortalResellerCustomersQuery = () =>
  useQuery({
    queryKey: [...PORTAL_KEY, 'customers'],
    queryFn: () => apiGet<ResellerCustomer[]>('/portal/reseller/customers'),
    retry: false,
  });

export const usePortalResellerInvoicesQuery = (
  page: number,
  isEnabled: boolean
) =>
  useQuery({
    queryKey: [...PORTAL_KEY, 'invoices', page],
    queryFn: () =>
      apiPage<ResellerInvoice>('/portal/reseller/invoices', {
        page,
        limit: PAGE_LIMIT,
      }),
    retry: false,
    enabled: isEnabled,
  });
