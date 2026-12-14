import { useMutation, useQueryClient } from '@tanstack/react-query';

import { apiGet, apiSend } from '../http/request';
import { invalidateAreas, useTenantQuery } from '../shared/tenant-query';

import type {
  AccessLogRow,
  AddConsentInput,
  AddWaitlistInput,
  Booking,
  CancelResult,
  CheckInInput,
  ClinicMember,
  ClinicRecord,
  ClinicServiceItem,
  ClinicSettings,
  Consent,
  CreateBookingInput,
  CreateReferralInput,
  FinishVisitInput,
  PatientFile,
  Referral,
  ReferralStatus,
  SaveMemberInput,
  SaveRecordInput,
  SaveServiceInput,
  Visit,
  WaitlistRow,
  WaitlistStatus,
  Wallet,
  WalletEntryInput,
} from './clinic.types';

export * from './clinic.types';

const CLINIC_AREA = 'clinic';
const QUEUE_REFRESH_MS = 30_000;

const key = (...parts: unknown[]) => [CLINIC_AREA, ...parts];
const patient = (contactId: string) => `/clinic/patients/${contactId}`;

export const useClinicSettingsQuery = (isEnabled = true) =>
  useTenantQuery(
    key('settings'),
    () => apiGet<ClinicSettings>('/clinic/settings'),
    { isEnabled }
  );

export const useClinicMembersQuery = () =>
  useTenantQuery(key('members'), () =>
    apiGet<ClinicMember[]>('/clinic/members')
  );

export const useClinicServicesQuery = (isActiveOnly = false) =>
  useTenantQuery(key('services', isActiveOnly), () =>
    apiGet<ClinicServiceItem[]>('/clinic/services', {
      isActiveOnly: isActiveOnly || undefined,
    })
  );

export const useClinicQueueQuery = (filter: {
  day?: string;
  doctorUserId?: string;
}) =>
  useTenantQuery(
    key('queue', filter),
    () => apiGet<Visit[]>('/clinic/queue', filter),
    { refetchInterval: QUEUE_REFRESH_MS }
  );

export const useVisitQuery = (id: string) =>
  useTenantQuery(key('visit', id), () => apiGet<Visit>(`/clinic/visits/${id}`));

export const useVisitRecordQuery = (id: string, isEnabled: boolean) =>
  useTenantQuery(
    key('visit', id, 'record'),
    () => apiGet<ClinicRecord | null>(`/clinic/visits/${id}/record`),
    { isEnabled }
  );

export const useCheckoutQuery = () =>
  useTenantQuery(key('checkout'), () => apiGet<Visit[]>('/clinic/checkout'), {
    refetchInterval: QUEUE_REFRESH_MS,
  });

export const useReferralsQuery = (status?: ReferralStatus) =>
  useTenantQuery(key('referrals', status), () =>
    apiGet<Referral[]>('/clinic/referrals', { status })
  );

export const useClinicBookingsQuery = (range: { from: string; to: string }) =>
  useTenantQuery(key('bookings', range), () =>
    apiGet<Booking[]>('/clinic/bookings', range)
  );

export const useWaitlistQuery = (status?: WaitlistStatus) =>
  useTenantQuery(key('waitlist', status), () =>
    apiGet<WaitlistRow[]>('/clinic/waitlist', { status })
  );

export const usePatientFileQuery = (contactId: string) =>
  useTenantQuery(key('patient', contactId), () =>
    apiGet<PatientFile>(patient(contactId))
  );

export const usePatientWalletQuery = (contactId: string) =>
  useTenantQuery(key('patient', contactId, 'wallet'), () =>
    apiGet<Wallet>(`${patient(contactId)}/wallet`)
  );

export const useAccessLogQuery = (contactId: string, isEnabled: boolean) =>
  useTenantQuery(
    key('patient', contactId, 'access-log'),
    () => apiGet<AccessLogRow[]>(`${patient(contactId)}/access-log`),
    { isEnabled }
  );

const useClinicMutation = <TInput, TResult>(
  send: (input: TInput) => Promise<TResult>
) => {
  const client = useQueryClient();
  return useMutation({
    mutationFn: send,
    onSuccess: () => invalidateAreas(client, [CLINIC_AREA]),
  });
};

export const useSaveClinicSettingsMutation = () =>
  useClinicMutation((input: ClinicSettings) =>
    apiSend<ClinicSettings>('PUT', '/clinic/settings', input)
  );

export const useSaveMemberMutation = () =>
  useClinicMutation(({ userId, ...body }: SaveMemberInput) =>
    apiSend<ClinicMember>('PUT', `/clinic/members/${userId}`, body)
  );

export const useRemoveMemberMutation = () =>
  useClinicMutation((userId: string) =>
    apiSend<null>('DELETE', `/clinic/members/${userId}`)
  );

export const useSaveServiceMutation = () =>
  useClinicMutation(({ id, ...body }: SaveServiceInput) =>
    id
      ? apiSend<ClinicServiceItem>('PUT', `/clinic/services/${id}`, body)
      : apiSend<ClinicServiceItem>('POST', '/clinic/services', body)
  );

export const useCheckInMutation = () =>
  useClinicMutation((input: CheckInInput) =>
    apiSend<Visit>('POST', '/clinic/visits', input)
  );

export const useCheckInBookingMutation = () =>
  useClinicMutation((bookingId: string) =>
    apiSend<Visit>('POST', `/clinic/visits/from-booking/${bookingId}`)
  );

export type VisitStep = 'start' | 'cancel';

export const useVisitStepMutation = () =>
  useClinicMutation((input: { id: string; step: VisitStep }) =>
    apiSend<Visit>('POST', `/clinic/visits/${input.id}/${input.step}`)
  );

export const useFinishVisitMutation = () =>
  useClinicMutation(({ id, ...body }: FinishVisitInput & { id: string }) =>
    apiSend<Visit>('POST', `/clinic/visits/${id}/finish`, body)
  );

export const useSaveRecordMutation = () =>
  useClinicMutation(({ id, ...body }: SaveRecordInput & { id: string }) =>
    apiSend<ClinicRecord>('PUT', `/clinic/visits/${id}/record`, body)
  );

export const useCreateReferralMutation = () =>
  useClinicMutation(({ id, ...body }: CreateReferralInput & { id: string }) =>
    apiSend<Referral>('POST', `/clinic/visits/${id}/referrals`, body)
  );

export const useAcceptReferralMutation = () =>
  useClinicMutation(
    ({
      id,
      ...body
    }: {
      id: string;
      doctorUserId: string;
      serviceId: string;
    }) => apiSend<Visit>('POST', `/clinic/referrals/${id}/accept`, body)
  );

export const useCancelReferralMutation = () =>
  useClinicMutation((id: string) =>
    apiSend<Referral>('POST', `/clinic/referrals/${id}/cancel`)
  );

export type CheckoutStep = 'invoice' | 'wallet' | 'close';

export const useCheckoutStepMutation = () =>
  useClinicMutation((input: { id: string; step: CheckoutStep }) =>
    apiSend<Visit>('POST', `/clinic/checkout/${input.id}/${input.step}`)
  );

export const useNextBookingMutation = () =>
  useClinicMutation((input: { id: string; startsAt: string }) =>
    apiSend<Visit>('POST', `/clinic/checkout/${input.id}/next-booking`, {
      startsAt: input.startsAt,
    })
  );

export const useCreateBookingMutation = () =>
  useClinicMutation((input: CreateBookingInput) =>
    apiSend<Booking>('POST', '/clinic/bookings', input)
  );

export const useDepositMutation = () =>
  useClinicMutation((input: { id: string; amount: number }) =>
    apiSend<Booking>('POST', `/clinic/bookings/${input.id}/deposit`, {
      amount: input.amount,
    })
  );

export const useRescheduleMutation = () =>
  useClinicMutation(
    ({ id, ...body }: { id: string; startsAt: string; isByClinic: boolean }) =>
      apiSend<Booking>('POST', `/clinic/bookings/${id}/reschedule`, body)
  );

export const useCancelBookingMutation = () =>
  useClinicMutation(({ id, ...body }: { id: string; isByClinic: boolean }) =>
    apiSend<CancelResult>('POST', `/clinic/bookings/${id}/cancel`, body)
  );

export const useNoShowMutation = () =>
  useClinicMutation((id: string) =>
    apiSend<Booking>('POST', `/clinic/bookings/${id}/no-show`)
  );

export const useAddWaitlistMutation = () =>
  useClinicMutation((input: AddWaitlistInput) =>
    apiSend<WaitlistRow>('POST', '/clinic/waitlist', input)
  );

export const useRemoveWaitlistMutation = () =>
  useClinicMutation((id: string) =>
    apiSend<WaitlistRow>('DELETE', `/clinic/waitlist/${id}`)
  );

export const useAddConsentMutation = () =>
  useClinicMutation(
    ({ contactId, ...body }: AddConsentInput & { contactId: string }) =>
      apiSend<Consent>('POST', `${patient(contactId)}/consents`, body)
  );

export const useWalletEntryMutation = () =>
  useClinicMutation(
    ({ contactId, ...body }: WalletEntryInput & { contactId: string }) =>
      apiSend<Wallet>('POST', `${patient(contactId)}/wallet`, body)
  );
