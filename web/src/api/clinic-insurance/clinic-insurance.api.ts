import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

export type InsuranceLinkMode = 'manual' | 'http_json';
export type InsurerKind =
  'tamin' | 'salamat' | 'armed_forces' | 'supplementary' | 'none';
export type CoverageStatus = 'covered' | 'not_covered' | 'failed';
export type PrescriptionStatus = 'draft' | 'registered' | 'failed';

export interface InsuranceLink {
  mode: InsuranceLinkMode;
  baseUrl: string | null;
  centerCode: string | null;
  hasApiToken: boolean;
  lastError: string | null;
}

/** The token is write-only: left out keeps the saved one. */
export interface SaveInsuranceLinkInput {
  mode: InsuranceLinkMode;
  baseUrl?: string | null;
  centerCode?: string | null;
  apiToken?: string;
}

export interface InsuranceCheck {
  id: string;
  contactId: string;
  visitId: string | null;
  insurer: InsurerKind;
  nationalCode: string;
  status: CoverageStatus;
  isManual: boolean;
  planName: string | null;
  coverPercent: number | null;
  validUntil: string | null;
  message: string | null;
  createdAt: string;
}

export interface ManualCoverageInput {
  isCovered: boolean;
  planName?: string;
  coverPercent?: number;
  validUntil?: string;
  note?: string;
}

export interface CreateInsuranceCheckInput {
  contactId: string;
  visitId?: string;
  insurer: InsurerKind;
  nationalCode?: string;
  manual?: ManualCoverageInput;
}

export interface PrescriptionItem {
  code: string | null;
  name: string;
  dose: string | null;
  quantity: number;
  instructions: string | null;
}

export interface PrescriptionItemInput {
  code?: string;
  name: string;
  dose?: string;
  quantity: number;
  instructions?: string;
}

export interface Prescription {
  id: string;
  contactId: string;
  visitId: string | null;
  doctorUserId: string;
  doctorName: string | null;
  doctorCode: string;
  insurer: InsurerKind;
  nationalCode: string | null;
  items: PrescriptionItem[];
  note: string | null;
  status: PrescriptionStatus;
  trackingCode: string | null;
  isManual: boolean;
  sentAt: string | null;
  error: string | null;
  createdAt: string;
}

export interface SavePrescriptionInput {
  contactId: string;
  visitId?: string;
  insurer: InsurerKind;
  nationalCode?: string;
  doctorCode: string;
  items: PrescriptionItemInput[];
  note?: string;
}

const INSURANCE_AREA = 'clinic-insurance';

export const useInsuranceLinkQuery = () =>
  useTenantQuery([INSURANCE_AREA, 'link'], () =>
    apiGet<InsuranceLink>('/clinic/insurance/link')
  );

export const useInsuranceChecksQuery = (contactId: string) =>
  useTenantQuery([INSURANCE_AREA, 'checks', contactId], () =>
    apiGet<InsuranceCheck[]>('/clinic/insurance/checks', { contactId })
  );

export const usePrescriptionsQuery = (
  filter: { contactId?: string; visitId?: string },
  isEnabled = true
) =>
  useTenantQuery(
    [INSURANCE_AREA, 'prescriptions', filter],
    () => apiGet<Prescription[]>('/clinic/prescriptions', filter),
    { isEnabled }
  );

const useInsuranceMutation = <I, O>(send: (input: I) => Promise<O>) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [INSURANCE_AREA]),
  });
};

export const useSaveInsuranceLinkMutation = () =>
  useInsuranceMutation((body: SaveInsuranceLinkInput) =>
    apiSend<InsuranceLink>('PUT', '/clinic/insurance/link', body)
  );

export const useCreateInsuranceCheckMutation = () =>
  useInsuranceMutation((body: CreateInsuranceCheckInput) =>
    apiSend<InsuranceCheck>('POST', '/clinic/insurance/checks', body)
  );

export const useSavePrescriptionMutation = () =>
  useInsuranceMutation((input: { id?: string; body: SavePrescriptionInput }) =>
    input.id
      ? apiSend<Prescription>(
          'PUT',
          `/clinic/prescriptions/${input.id}`,
          input.body
        )
      : apiSend<Prescription>('POST', '/clinic/prescriptions', input.body)
  );

export const useSendPrescriptionMutation = () =>
  useInsuranceMutation((input: { id: string; trackingCode?: string }) =>
    apiSend<Prescription>('POST', `/clinic/prescriptions/${input.id}/send`, {
      trackingCode: input.trackingCode,
    })
  );

export const useDeletePrescriptionMutation = () =>
  useInsuranceMutation((id: string) =>
    apiSend<null>('DELETE', `/clinic/prescriptions/${id}`)
  );
