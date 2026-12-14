import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { INVOICES_AREA } from '../invoices/invoices.api';
import { apiGet, apiPage, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type PayLinkStatus = 'open' | 'paid' | 'cancelled';
export type ContractPeriod = 'monthly' | 'quarterly' | 'yearly';
export type ContractStatus = 'active' | 'paused' | 'cancelled' | 'ended';
export type TaxSubmissionStatus =
  'pending' | 'accepted' | 'rejected' | 'failed';
export type TaxSubject = 'original' | 'cancellation';

export interface FinanceSettings {
  legalName: string | null;
  economicCode: string | null;
  nationalId: string | null;
  registrationNo: string | null;
  postalCode: string | null;
  phone: string | null;
  address: string | null;
  invoiceFooter: string | null;
  merchantId: string | null;
  isOnlinePaymentReady: boolean;
  isTaxEnabled: boolean;
  taxMemoryId: string | null;
  taxServiceId: string | null;
  taxBridgeUrl: string | null;
  hasTaxBridgeToken: boolean;
  isTaxReady: boolean;
}

/** Strings: an empty one clears the field; a missing token keeps the saved one. */
export type SaveFinanceSettingsInput = Partial<
  Record<
    | 'legalName'
    | 'economicCode'
    | 'nationalId'
    | 'registrationNo'
    | 'postalCode'
    | 'phone'
    | 'address'
    | 'invoiceFooter'
    | 'merchantId'
    | 'taxMemoryId'
    | 'taxServiceId'
    | 'taxBridgeUrl'
    | 'taxBridgeToken',
    string
  >
> & { isTaxEnabled?: boolean };

export interface PayLink {
  id: string;
  invoiceId: string;
  installmentId: string | null;
  amount: number;
  status: PayLinkStatus;
  url: string;
  expiresAt: string;
  paidAt: string | null;
  refId: string | null;
  sentTo: string | null;
  createdAt: string;
}

export interface CreatePayLinkInput {
  invoiceId: string;
  installmentId?: string;
  isSendSms?: boolean;
  phone?: string;
}

export interface PublicPayLink {
  businessName: string;
  invoiceNumber: number;
  amount: number;
  status: PayLinkStatus;
  isExpired: boolean;
  isInstallment: boolean;
  expiresAt: string;
  paidAt: string | null;
  refId: string | null;
}

export interface ContractLine {
  productId: string | null;
  description: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxRate: number | null;
}

export interface Contract {
  id: string;
  title: string;
  contactId: string;
  contactName: string | null;
  serviceContactId: string | null;
  serviceContactName: string | null;
  period: ContractPeriod;
  status: ContractStatus;
  startDate: string;
  endDate: string | null;
  nextInvoiceDate: string;
  periodAmount: number;
  lines: ContractLine[];
  isAutoIssue: boolean;
  isSendPayLink: boolean;
  notes: string | null;
  invoiceCount: number;
  lastInvoiceId: string | null;
  createdAt: string;
}

export interface SaveContractInput {
  title: string;
  contactId: string;
  serviceContactId: string | null;
  period: ContractPeriod;
  startDate: string;
  endDate: string | null;
  lines: {
    productId?: string;
    description: string;
    quantity: number;
    unitPrice: number;
    discountAmount?: number;
    taxRate?: number | null;
  }[];
  isAutoIssue: boolean;
  isSendPayLink: boolean;
  notes?: string;
}

export interface ContractFilter {
  status?: ContractStatus;
  search?: string;
  page: number;
}

export interface TaxSubmission {
  id: string;
  invoiceId: string;
  invoiceNumber: number;
  subject: TaxSubject;
  taxId: string;
  status: TaxSubmissionStatus;
  referenceNumber: string | null;
  errors: string | null;
  sentAt: string;
  checkedAt: string | null;
}

const FINANCE_AREA = 'finance';
const PAGE_LIMIT = 20;

const useFinanceMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [FINANCE_AREA, INVOICES_AREA]),
  });
};

export const useFinanceSettingsQuery = (isEnabled = true) =>
  useTenantQuery(
    [FINANCE_AREA, 'settings'],
    () => apiGet<FinanceSettings>('/finance/settings'),
    { isEnabled }
  );

export const useSaveFinanceSettingsMutation = () =>
  useFinanceMutation((input: SaveFinanceSettingsInput) =>
    apiSend<FinanceSettings>('PUT', '/finance/settings', input)
  );

export const usePayLinksQuery = (invoiceId: string, isEnabled = true) =>
  useTenantQuery(
    [FINANCE_AREA, 'pay-links', invoiceId],
    () => apiGet<PayLink[]>('/finance/pay-links', { invoiceId }),
    { isEnabled }
  );

export const useCreatePayLinkMutation = () =>
  useFinanceMutation((input: CreatePayLinkInput) =>
    apiSend<PayLink>('POST', '/finance/pay-links', input)
  );

export const useCancelPayLinkMutation = () =>
  useFinanceMutation((id: string) =>
    apiSend<PayLink>('POST', `/finance/pay-links/${id}/cancel`)
  );

export const useContractsQuery = (filter: ContractFilter) =>
  useTenantQuery([FINANCE_AREA, 'contracts', filter], () =>
    apiPage<Contract>('/finance/contracts', {
      status: filter.status,
      search: filter.search || undefined,
      page: filter.page,
      limit: PAGE_LIMIT,
    })
  );

export const useContractQuery = (id: string) =>
  useTenantQuery([FINANCE_AREA, 'contract', id], () =>
    apiGet<Contract>(`/finance/contracts/${id}`)
  );

export const useSaveContractMutation = () =>
  useFinanceMutation((input: { id?: string; body: SaveContractInput }) =>
    input.id
      ? apiSend<Contract>('PUT', `/finance/contracts/${input.id}`, input.body)
      : apiSend<Contract>('POST', '/finance/contracts', input.body)
  );

export const useContractStatusMutation = () =>
  useFinanceMutation(
    (input: { id: string; status: 'active' | 'paused' | 'cancelled' }) =>
      apiSend<Contract>('PATCH', `/finance/contracts/${input.id}/status`, {
        status: input.status,
      })
  );

export const useInvoiceContractNowMutation = () =>
  useFinanceMutation((id: string) =>
    apiSend<{ invoiceId: string; invoiceNumber: number; contract: Contract }>(
      'POST',
      `/finance/contracts/${id}/invoice-now`
    )
  );

export const useTaxSubmissionsQuery = (filter: {
  status?: TaxSubmissionStatus;
  page: number;
}) =>
  useTenantQuery([FINANCE_AREA, 'tax', filter], () =>
    apiPage<TaxSubmission>('/finance/tax/submissions', {
      status: filter.status,
      page: filter.page,
      limit: PAGE_LIMIT,
    })
  );

export const useInvoiceTaxQuery = (invoiceId: string, isEnabled: boolean) =>
  useTenantQuery(
    [FINANCE_AREA, 'tax-invoice', invoiceId],
    () => apiGet<TaxSubmission[]>(`/finance/tax/invoices/${invoiceId}`),
    { isEnabled }
  );

export const useSendTaxMutation = () =>
  useFinanceMutation((input: { invoiceId: string; isCancel: boolean }) =>
    apiSend<TaxSubmission>(
      'POST',
      `/finance/tax/invoices/${input.invoiceId}/${input.isCancel ? 'cancel' : 'send'}`
    )
  );

export const useCheckTaxMutation = () =>
  useFinanceMutation((id: string) =>
    apiSend<TaxSubmission>('POST', `/finance/tax/submissions/${id}/check`)
  );

/** The pay page needs no login: the token in the link is the secret. */
export const usePublicPayLinkQuery = (token: string) =>
  useQuery({
    queryKey: ['public-pay-link', token],
    queryFn: () => apiGet<PublicPayLink>(`/public/pay-links/${token}`),
    retry: false,
  });

export const useStartPayLinkMutation = () =>
  useMutation({
    mutationFn: (token: string) =>
      apiSend<{ redirectUrl: string }>(
        'POST',
        `/public/pay-links/${token}/start`
      ),
  });

export const useVerifyPayLinkMutation = () =>
  useMutation({
    mutationFn: (input: { token: string; authority: string; status: string }) =>
      apiSend<PublicPayLink>(
        'POST',
        `/public/pay-links/${input.token}/verify`,
        {
          authority: input.authority,
          status: input.status,
        }
      ),
  });
