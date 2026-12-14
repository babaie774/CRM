'use client';

import {
  useDeletePrescriptionMutation,
  useInsuranceLinkQuery,
  usePrescriptionsQuery,
  useSavePrescriptionMutation,
  useSendPrescriptionMutation,
  useVisitQuery,
} from '@/api';
import { useSession } from '@/shared/hooks/auth/useSession';
import { mutationState } from '@/shared/hooks/mutation-state';

/** Prescriptions of one visit; its doctor writes and registers them (28.14). */
export function useVisitPrescriptions(visitId: string) {
  const session = useSession();
  const visit = useVisitQuery(visitId);
  const link = useInsuranceLinkQuery();
  const list = usePrescriptionsQuery({ visitId });
  const save = useSavePrescriptionMutation();
  const send = useSendPrescriptionMutation();
  const remove = useDeletePrescriptionMutation();
  const doctorUserId = visit.data?.doctorUserId;
  return {
    contactId: visit.data?.contactId ?? null,
    isDoctor: Boolean(doctorUserId) && doctorUserId === session.profile?.userId,
    isManager: session.isManager,
    isManual: link.data?.mode !== 'http_json',
    prescriptions: list.data ?? [],
    isLoading: list.isPending || visit.isPending,
    isHidden: list.isError,
    save: mutationState(save),
    send: mutationState(send),
    remove: mutationState(remove),
  };
}

/** Read-only list on the patient file. */
export function usePatientPrescriptions(contactId: string) {
  const list = usePrescriptionsQuery({ contactId });
  return {
    prescriptions: list.data ?? [],
    isLoading: list.isPending,
    isHidden: list.isError,
  };
}

export type VisitPrescriptionsState = ReturnType<typeof useVisitPrescriptions>;
